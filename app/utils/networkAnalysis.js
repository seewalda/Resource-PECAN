/**
 * Netzwerk-Auswertung (Häufigkeit, Zentralität, Rangwerte, Gesamtbewertung, Therapie-Reihenfolge).
 * 1:1 aus FinalResult.js ausgelagert, damit dieselbe Berechnung auch für die SoSci-Übertragung genutzt werden kann.
 */

/*
 * Reaktionen aus Schritt 5 (Reaktionsseite):
 *   currentReactions   – Schritt 1: aktuelle Reaktionen (+ currentReactionsIntensities)
 *   reactionHelpfulness – Schritt 2: Einordnung je aktueller Reaktion: short | long | both | neither
 *   newReactions       – Schritt 3: neue hilfreiche Reaktionen (+ newReactionsIntensities)
 */
export const REACTION_GROUPS = ["currentReactions", "newReactions"];
export const HELPFULNESS_TYPES = ["short", "long", "both", "neither"];

// Häufigkeit (1–10) einer Reaktion, egal aus welchem Schritt
export function getReactionIntensity(formData, reaction) {
  for (const key of REACTION_GROUPS) {
    const value = formData[`${key}Intensities`]?.[reaction];
    if (value) return value;
  }
  return 1;
}

// Typ einer Reaktion: "new" (Schritt 3) oder die Einordnung aus Schritt 2 ("" wenn unbekannt)
export function getReactionType(formData, reaction) {
  if ((formData.newReactions || []).includes(reaction)) return "new";
  if ((formData.currentReactions || []).includes(reaction)) {
    return formData.reactionHelpfulness?.[reaction] || "";
  }
  return "";
}

// Reaktionen, die ins Netzwerk dürfen: langfristig hilfreich, beides, sowie alle neuen
export function getNetworkEligibleReactions(formData) {
  const current = (formData.currentReactions || [])
    .filter((reaction) =>
      ["long", "both"].includes(formData.reactionHelpfulness?.[reaction])
    )
    .map((reaction) => ({
      reaction,
      type: formData.reactionHelpfulness[reaction],
      intensity: getReactionIntensity(formData, reaction),
    }));
  const fresh = (formData.newReactions || []).map((reaction) => ({
    reaction,
    type: "new",
    intensity: getReactionIntensity(formData, reaction),
  }));
  return [...current, ...fresh];
}

// Calculate network analysis data for each element
export function calculateNetworkAnalysis(formData, connections) {
  const allNodes = buildNetworkNodes(formData);

  // First pass: calculate raw metrics for all nodes
  const rawData = allNodes
    .map((node) => {
      // Calculate frequency (use the intensity value)
      const frequency = node.intensity || 1;

      // Calculate centrality (out-strength centrality: sum of weighted outgoing connections only)
      const outgoingConnections = connections.filter(
        (conn) => conn.source === node.id
      );
      const centrality = outgoingConnections.reduce(
        (sum, conn) => sum + (conn.data?.intensity || 1),
        0
      );

      // Calculate number of connections (both incoming and outgoing for connection count metric)
      const incomingConnections = connections.filter(
        (conn) => conn.target === node.id
      );
      const connectionCount =
        incomingConnections.length + outgoingConnections.length;

      return {
        node,
        frequency,
        centrality,
        connectionCount,
      };
    })
    .filter((item) => item.node.category === "behavioral"); // Only show behavioral reactions in the bar chart

  // Standardize and rank frequency (Rangwert Häufigkeit)
  const frequencies = rawData.map((item) => item.frequency);
  const sortedFrequencies = [...frequencies].sort((a, b) => a - b); // Reverse ranking logic
  // Assign unique ranks and average for ties
  let freqRanks = frequencies.map((f) => sortedFrequencies.indexOf(f) + 1);
  // Find ties and average their ranks
  const freqRankMap = {};
  sortedFrequencies.forEach((val, idx) => {
    if (!freqRankMap[val]) freqRankMap[val] = [];
    freqRankMap[val].push(idx + 1);
  });
  freqRanks = frequencies.map((f) => {
    const ranks = freqRankMap[f];
    if (ranks.length > 1) {
      // Average the ranks for ties
      return parseFloat(
        (ranks.reduce((a, b) => a + b, 0) / ranks.length).toFixed(2)
      );
    }
    return ranks[0];
  });

  // Standardize and rank centrality (Rangwert Zentralität)
  const centralities = rawData.map((item) => item.centrality);
  const sortedCentralities = [...centralities].sort((a, b) => a - b); // Reverse ranking logic
  // Assign unique ranks and average for ties
  let centralityRanks = centralities.map(
    (c) => sortedCentralities.indexOf(c) + 1
  );
  // Find ties and average their ranks
  const centralityRankMap = {};
  sortedCentralities.forEach((val, idx) => {
    if (!centralityRankMap[val]) centralityRankMap[val] = [];
    centralityRankMap[val].push(idx + 1);
  });
  centralityRanks = centralities.map((c) => {
    const ranks = centralityRankMap[c];
    if (ranks.length > 1) {
      // Average the ranks for ties
      return parseFloat(
        (ranks.reduce((a, b) => a + b, 0) / ranks.length).toFixed(2)
      );
    }
    return ranks[0];
  });

  return rawData.map((item, idx) => {
    const overallScore = (freqRanks[idx] + centralityRanks[idx]) / 2; // Calculate Gesamtbewertung
    return {
      name: item.node.name,
      fullName: item.node.fullName || item.node.name,
      frequency: item.frequency,
      centrality: item.centrality,
      connectionCount: item.connectionCount,
      type: item.node.type,
      category: item.node.category,
      rankFrequency: freqRanks[idx],
      rankCentrality: centralityRanks[idx],
      overallScore: parseFloat(overallScore.toFixed(2)), // Round to 2 decimal places
    };
  });
}

// Knoten des Netzwerks aus der Auswahl in Schritt 6 (Gedanke, Gefühl, Körper, bis zu 3 Reaktionen)
export function buildNetworkNodes(formData) {
  // Get selected reactions from Step 6
  const selectedReactions = formData.selectedReactionsForResults || {};

  // Define all nodes in the network based on selected reactions
  const allNodes = [];

  // Add selected gedanken reaction if exists
  if (selectedReactions.gedanken) {
    const intensity =
      formData.gedankenReactionsIntensities?.[selectedReactions.gedanken] ||
      1;
    allNodes.push({
      id: "selected-gedanken",
      name:
        selectedReactions.gedanken.length > 25
          ? selectedReactions.gedanken.substring(0, 25) + "..."
          : selectedReactions.gedanken,
      fullName: selectedReactions.gedanken,
      type: "reaction",
      intensity: intensity,
      category: "gedanken",
    });
  }

  // Add selected gefuehle reaction if exists
  if (selectedReactions.gefuehle) {
    const intensity =
      formData.gefuehleReactionsIntensities?.[selectedReactions.gefuehle] ||
      1;
    allNodes.push({
      id: "selected-gefuehle",
      name:
        selectedReactions.gefuehle.length > 25
          ? selectedReactions.gefuehle.substring(0, 25) + "..."
          : selectedReactions.gefuehle,
      fullName: selectedReactions.gefuehle,
      type: "reaction",
      intensity: intensity,
      category: "gefuehle",
    });
  }

  // Add selected koerper reaction if exists
  if (selectedReactions.koerper) {
    const intensity =
      formData.koerperReactionsIntensities?.[selectedReactions.koerper] || 1;
    allNodes.push({
      id: "selected-koerper",
      name:
        selectedReactions.koerper.length > 25
          ? selectedReactions.koerper.substring(0, 25) + "..."
          : selectedReactions.koerper,
      fullName: selectedReactions.koerper,
      type: "reaction",
      intensity: intensity,
      category: "koerper",
    });
  }

  // Add selected behavioral reactions
  if (
    selectedReactions.behavioral &&
    selectedReactions.behavioral.length > 0
  ) {
    selectedReactions.behavioral.forEach((reaction, index) => {
      const intensity = getReactionIntensity(formData, reaction);

      allNodes.push({
        id: `selected-behavioral-${index}`,
        name:
          reaction.length > 25 ? reaction.substring(0, 25) + "..." : reaction,
        fullName: reaction,
        type: "reaction",
        intensity: intensity,
        category: "behavioral",
      });
    });
  }

  return allNodes;
}

export function getTherapyOrder(networkAnalysisData) {
  // Generate recommended order based on highest Gesamtbewertung (overallScore)
  const sortedByOverallScore = [...networkAnalysisData].sort(
    (a, b) => b.overallScore - a.overallScore
  );
  const overallScores = sortedByOverallScore.map((r) => r.overallScore);
  const uniqueScores = Array.from(new Set(overallScores));
  let highestRanked = [];
  let middleRanked = [];
  let lowestRanked = [];
  if (sortedByOverallScore.length > 0) {
    const highestScore = sortedByOverallScore[0].overallScore;
    const lowestScore =
      sortedByOverallScore[sortedByOverallScore.length - 1].overallScore;
    highestRanked = sortedByOverallScore
      .filter((r) => r.overallScore === highestScore)
      .map((r) => r.fullName);
    lowestRanked = sortedByOverallScore
      .filter((r) => r.overallScore === lowestScore)
      .map((r) => r.fullName);
    if (uniqueScores.length === 3) {
      // Find middle score
      const middleScore = uniqueScores.sort((a, b) => b - a)[1];
      middleRanked = sortedByOverallScore
        .filter((r) => r.overallScore === middleScore)
        .map((r) => r.fullName);
    }
  }

  return { uniqueScores, highestRanked, middleRanked, lowestRanked };
}
