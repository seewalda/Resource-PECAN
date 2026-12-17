/**
 * Datenübertragung an SoSci Survey.
 *
 * Läuft Resource PECAN in einem iframe (z. B. auf einer SoSci-Fragebogenseite), wird der aktuelle
 * Stand per postMessage an die umgebende Seite geschickt. Dort schreibt ein kleines Skript
 * die Werte in versteckte SoSci-Variablen (siehe sosci/resource-pecan-einbettung.html).
 * Als eigenständige Website (nicht eingebettet) wird nichts gesendet.
 */

import { useEffect, useState } from 'react';
import { createExportData } from './dataValidation';
import { buildNetworkNodes, calculateNetworkAnalysis, getTherapyOrder } from './networkAnalysis';

// Nur diese Seite darf die Daten empfangen. Für einen anderen SoSci-Server beim Build
// NEXT_PUBLIC_SOSCI_ORIGIN setzen (z. B. "https://umfragen.uni-beispiel.de").
const SOSCI_ORIGIN = process.env.NEXT_PUBLIC_SOSCI_ORIGIN || 'https://www.soscisurvey.de';

// Schritt, ab dem die Ergebnisse angezeigt wurden (FinalResult)
const RESULTS_STEP = 8;
// Schritt, in dem die Verbindungen gezeichnet werden (ConnectionsMap)
const CONNECTIONS_STEP = 7;

// Knoten im Netzwerk → Name in den SoSci-Variablen (Nodes_<Name>_First_PECAN…)
const NODE_NAMES = {
    'selected-gedanken': 'Thought',
    'selected-gefuehle': 'Feeling',
    'selected-koerper': 'Body',
    'selected-behavioral-0': 'Reaction1',
    'selected-behavioral-1': 'Reaction2',
    'selected-behavioral-2': 'Reaction3',
};

// Feld, in dem eine Reaktion in Schritt 5 eingetragen wurde → Reaktionstyp
const REACTION_TYPES = [
    ['behaviorReactions', 'behavioral'],
    ['thoughtManagementReactions', 'cognitive'],
    ['feelingManagementReactions', 'affective'],
    ['socialBehaviorReactions', 'social'],
];

/**
 * Einzelwerte je Knoten:
 *   Nodes_<Name>_First_PECAN   – Text des Knotens
 *   Nodes_<Name>_First_PECAN1  – Stärke des Erlebens / Häufigkeit der Reaktion (1–10)
 *   Nodes_<Name>_First_PECAN2  – Anzahl abgehender Verbindungen
 *   Nodes_<Name>_First_PECAN3  – Intensität abgehender Verbindungen (Summe = Zentralität)
 *   Nodes_ReactionX_First_PECANType – behavioral / cognitive / affective / social
 * Nicht vorhandene Knoten bleiben leer. Verbindungswerte bleiben leer, solange der
 * Schritt "Verbindungen" noch nicht erreicht wurde.
 */
function buildNodeFields(formData, connections, maxStepReached) {
    const fields = {};
    Object.values(NODE_NAMES).forEach((name) => {
        const prefix = `Nodes_${name}_First_PECAN`;
        fields[prefix] = '';
        fields[`${prefix}1`] = '';
        fields[`${prefix}2`] = '';
        fields[`${prefix}3`] = '';
        if (name.startsWith('Reaction')) fields[`${prefix}Type`] = '';
    });

    buildNetworkNodes(formData).forEach((node) => {
        const name = NODE_NAMES[node.id];
        if (!name) return;
        const prefix = `Nodes_${name}_First_PECAN`;

        fields[prefix] = node.fullName;
        fields[`${prefix}1`] = String(node.intensity);

        if (maxStepReached >= CONNECTIONS_STEP) {
            // Gleiche Berechnung wie die Zentralität auf der Ergebnisseite
            const outgoing = connections.filter((conn) => conn.source === node.id);
            fields[`${prefix}2`] = String(outgoing.length);
            fields[`${prefix}3`] = String(
                outgoing.reduce((sum, conn) => sum + (conn.data?.intensity || 1), 0)
            );
        }

        if (node.category === 'behavioral') {
            const match = REACTION_TYPES.find(([key]) => (formData[key] || []).includes(node.fullName));
            fields[`${prefix}Type`] = match ? match[1] : '';
        }
    });

    return fields;
}

export function isEmbedded() {
    try {
        return typeof window !== 'undefined' && window.parent !== window;
    } catch {
        return true; // Zugriff verweigert = in fremdem Frame
    }
}

/**
 * React-Hook: Läuft Resource PECAN eingebettet (z. B. in SoSci)?
 * Liefert erst nach dem Laden im Browser true/false, vorher undefined.
 * So bleiben ausgeblendete Optionen in SoSci auch beim ersten Anzeigen unsichtbar.
 */
export function useIsEmbedded() {
    const [embedded, setEmbedded] = useState(undefined);
    useEffect(() => {
        setEmbedded(isEmbedded());
    }, []);
    return embedded;
}

/**
 * Baut die Daten für SoSci.
 * @param {object} formData
 * @param {array} connections
 * @param {number} currentStep
 * @param {number} maxStepReached - höchster bisher erreichter Schritt (-1 … 8)
 */
export function buildSoSciPayload(formData, connections, currentStep, maxStepReached) {
    const payload = {
        json: JSON.stringify(createExportData(formData, connections, currentStep)),
        lastStep: String(maxStepReached),
        therapy1: '',
        therapy2: '',
        therapy3: '',
        scores: '',
        ...buildNodeFields(formData, connections, maxStepReached),
    };

    // Auswertung erst übertragen, wenn die Ergebnisseite erreicht wurde
    if (maxStepReached < RESULTS_STEP) return payload;

    const analysis = calculateNetworkAnalysis(formData, connections);
    const { uniqueScores, highestRanked, middleRanked, lowestRanked } = getTherapyOrder(analysis);

    // Gleiche Reihenfolge wie auf der Ergebnisseite angezeigt
    const join = (list) => list.join(' / ');
    payload.therapy1 = join(highestRanked);
    if (uniqueScores.length === 2) payload.therapy2 = join(lowestRanked);
    if (uniqueScores.length === 3) {
        payload.therapy2 = join(middleRanked);
        payload.therapy3 = join(lowestRanked);
    }

    payload.scores = JSON.stringify(
        analysis.map((r) => ({
            reaction: r.fullName,
            frequency: r.frequency,
            centrality: r.centrality,
            rankFrequency: r.rankFrequency,
            rankCentrality: r.rankCentrality,
            overallScore: r.overallScore,
        }))
    );

    return payload;
}

export function sendToSoSci(payload) {
    if (!isEmbedded()) return;
    window.parent.postMessage({ source: 'resource-pecan', version: 1, payload }, SOSCI_ORIGIN);
}
