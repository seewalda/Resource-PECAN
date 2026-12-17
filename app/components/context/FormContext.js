'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { createExportData } from '../../utils/dataValidation';
import { buildSoSciPayload, isEmbedded, sendToSoSci } from '../../utils/sosciBridge';

const FormContext = createContext(null);

export function FormProvider({ children }) {
    const [currentStep, setCurrentStep] = useState(-1); // Start at Step0 (welcome/import)
    const [formData, setFormData] = useState({
        situation: '', // First step - current situation
        gedankenReactions: [], // Second step - thought-related reactions (max 5)
        gedankenReactionsIntensities: {}, // Second step - thought reaction intensities
        gefuehleReactions: [], // Third step - feeling-related reactions (max 5)
        gefuehleReactionsIntensities: {}, // Third step - feeling reaction intensities
        koerperReactions: [], // Fourth step - body-related reactions (max 5)
        koerperReactionsIntensities: {}, // Fourth step - body reaction intensities
        behaviorReactions: [], // Fifth step - behavioral reactions
        behaviorReactionsIntensities: {}, // Fifth step - behavioral reaction intensities
        thoughtManagementReactions: [], // Fifth step - thought management reactions
        thoughtManagementReactionsIntensities: {}, // Fifth step - thought management reaction intensities
        feelingManagementReactions: [], // Fifth step - feeling management reactions
        feelingManagementReactionsIntensities: {}, // Fifth step - feeling management reaction intensities
        socialBehaviorReactions: [], // Fifth step - social behavior reactions
        socialBehaviorReactionsIntensities: {}, // Fifth step - social behavior reaction intensities
        selectedReactionsForResults: { // Sixth step - selected reactions for final results
            gedanken: '',
            gefuehle: '',
            koerper: '',
            behavioral: [] // max 3 behavioral reactions from all categories
        },
    });
    const [connections, setConnections] = useState([]);
    const [result, setResult] = useState(null);

    // SoSci-Übertragung: höchster erreichter Schritt (wird bei Neustart zurückgesetzt)
    const maxStepReached = useRef(-1);
    maxStepReached.current = Math.max(maxStepReached.current, currentStep);

    // Wenn eingebettet (iframe), aktuellen Stand nach jeder Änderung an SoSci senden
    useEffect(() => {
        if (!isEmbedded()) return;
        const timer = setTimeout(() => {
            sendToSoSci(buildSoSciPayload(formData, connections, currentStep, maxStepReached.current));
        }, 500);
        return () => clearTimeout(timer);
    }, [formData, connections, currentStep]);

    const setResultScreen = (value) => {
        setResult(value);
    };

    const nextStep = () => {
        setCurrentStep(prev => prev + 1);
    };

    const prevStep = () => {
        setCurrentStep(prev => prev - 1);
    };

    const goToStep = (stepNumber) => {
        setCurrentStep(stepNumber);
    };

    const getMaxAccessibleStep = () => {
        if (currentStep === 0) return 0; // Only Step 0 accessible initially
        if (!formData.situation.trim()) return 1;
        if (formData.gedankenReactions.length === 0) return 2;
        if (formData.gefuehleReactions.length === 0) return 3;
        if (formData.koerperReactions.length === 0) return 4;

        const hasReactions = formData.behaviorReactions.length > 0 ||
            formData.thoughtManagementReactions.length > 0 ||
            formData.feelingManagementReactions.length > 0 ||
            formData.socialBehaviorReactions.length > 0;
        if (!hasReactions) return 5;

        return 7; // All steps accessible including connections step
    };

    const updateFormData = (fieldName, value) => {
        setFormData(prev => ({
            ...prev,
            [fieldName]: value
        }));
    };

    const updateConnections = (newConnections) => {
        setConnections(newConnections);
    };

    const updateConnectionIntensity = (connectionId, intensity) => {
        setConnections(prev =>
            prev.map(conn =>
                conn.id === connectionId
                    ? { ...conn, data: { ...conn.data, intensity } }
                    : conn
            )
        );
    };

    const exportData = () => {
        // Create comprehensive export data using the utility function
        const dataToExport = createExportData(formData, connections, currentStep);

        // Create a blob with the data
        const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });

        // Create a temporary URL for the blob
        const url = URL.createObjectURL(blob);

        // Create a temporary link element
        const link = document.createElement('a');
        link.href = url;

        // Generate filename with timestamp
        const timestamp = new Date().toISOString().split('T')[0];
        link.download = `network-theory-data-${timestamp}.json`;

        // Append to the body, click the link, and clean up
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const importData = async (importedData) => {
        try {
            console.log('Starting import with data:', importedData);

            // Update form data first
            const newFormData = {
                situation: importedData.situation || '',
                gedankenReactions: importedData.gedankenReactions || [],
                gedankenReactionsIntensities: importedData.gedankenReactionsIntensities || {},
                gefuehleReactions: importedData.gefuehleReactions || [],
                gefuehleReactionsIntensities: importedData.gefuehleReactionsIntensities || {},
                koerperReactions: importedData.koerperReactions || [],
                koerperReactionsIntensities: importedData.koerperReactionsIntensities || {},
                behaviorReactions: importedData.behaviorReactions || [],
                behaviorReactionsIntensities: importedData.behaviorReactionsIntensities || {},
                thoughtManagementReactions: importedData.thoughtManagementReactions || [],
                thoughtManagementReactionsIntensities: importedData.thoughtManagementReactionsIntensities || {},
                feelingManagementReactions: importedData.feelingManagementReactions || [],
                feelingManagementReactionsIntensities: importedData.feelingManagementReactionsIntensities || {},
                socialBehaviorReactions: importedData.socialBehaviorReactions || [],
                socialBehaviorReactionsIntensities: importedData.socialBehaviorReactionsIntensities || {},
                selectedReactionsForResults: importedData.selectedReactionsForResults || {
                    gedanken: '',
                    gefuehle: '',
                    koerper: '',
                    behavioral: []
                }
            };

            console.log('Setting form data:', newFormData);
            setFormData(newFormData);

            // Clean up connections to ensure they reference valid nodes
            const originalConnections = importedData.connections || [];
            console.log('Original connections from import:', originalConnections);

            const cleanedConnections = cleanImportedConnections(
                originalConnections,
                importedData.selectedReactionsForResults?.behavioral || []
            );

            console.log('Cleaned connections:', cleanedConnections);
            setConnections(cleanedConnections);

            // Set current step
            setCurrentStep(importedData.currentStep || 1);

            // Clear any existing result
            setResult(null);

            return { success: true };
        } catch (error) {
            console.error('Error importing data:', error);
            return {
                success: false,
                error: error.message || 'Failed to import data'
            };
        }
    };

    // Helper function to clean imported connections
    const cleanImportedConnections = (connections, behavioralReactions) => {
        if (!connections || !Array.isArray(connections)) {
            return [];
        }

        // Define valid node IDs based on current structure (matching ConnectionsMapClient)
        const validNodeIds = new Set();

        // Add selected reaction node IDs (these are always present if selected)
        validNodeIds.add('selected-gedanken');
        validNodeIds.add('selected-gefuehle');
        validNodeIds.add('selected-koerper');

        // Add behavioral reaction node IDs based on behavioral reactions
        if (behavioralReactions && behavioralReactions.length > 0) {
            behavioralReactions.forEach((_, index) => {
                validNodeIds.add(`selected-behavioral-${index}`);
            });
        }

        console.log('Valid node IDs for import:', Array.from(validNodeIds));
        console.log('Connections to validate:', connections.map(c => ({ source: c.source, target: c.target, id: c.id })));

        // Filter connections to only include those with valid source and target
        const validConnections = connections.filter(connection => {
            const hasValidSource = validNodeIds.has(connection.source);
            const hasValidTarget = validNodeIds.has(connection.target);

            if (!hasValidSource || !hasValidTarget) {
                console.warn(`Removing invalid connection: ${connection.source} -> ${connection.target}`);
                console.warn(`Valid sources: ${hasValidSource}, Valid targets: ${hasValidTarget}`);
                return false;
            }

            return true;
        }).map(connection => {
            // Ensure the connection has proper structure but preserve the original styling
            return {
                ...connection,
                animated: false, // Ensure no animation
                style: {
                    ...connection.style // Keep original style instead of overriding
                },
                markerEnd: {
                    ...connection.markerEnd // Keep original marker styling
                }
            };
        });

        console.log('Final valid connections:', validConnections.length, 'out of', connections.length);
        return validConnections;
    };

    const resetForm = () => {
        maxStepReached.current = 0;
        setCurrentStep(0); // Reset to Step 0
        setFormData({
            situation: '',
            gedankenReactions: [],
            gedankenReactionsIntensities: {},
            gefuehleReactions: [],
            gefuehleReactionsIntensities: {},
            koerperReactions: [],
            koerperReactionsIntensities: {},
            behaviorReactions: [],
            behaviorReactionsIntensities: {},
            thoughtManagementReactions: [],
            thoughtManagementReactionsIntensities: {},
            feelingManagementReactions: [],
            feelingManagementReactionsIntensities: {},
            socialBehaviorReactions: [],
            socialBehaviorReactionsIntensities: {},
            selectedReactionsForResults: {
                gedanken: '',
                gefuehle: '',
                koerper: '',
                behavioral: []
            }
        });
        setConnections([]);
        setResult(null);
    };

    return (
        <FormContext.Provider
            value={{
                currentStep,
                formData,
                connections,
                result,
                nextStep,
                prevStep,
                goToStep,
                setCurrentStep,
                getMaxAccessibleStep,
                updateFormData,
                updateConnections,
                updateConnectionIntensity,
                setResultScreen,
                exportData,
                importData,
                resetForm
            }}
        >
            {children}
        </FormContext.Provider>
    );
}

FormProvider.propTypes = {
    children: PropTypes.node.isRequired,
};

export function useFormContext() {
    const context = useContext(FormContext);
    if (!context) {
        throw new Error('useFormContext must be used within a FormProvider');
    }
    return context;
}
