'use client';

import { useFormContext } from './context/FormContext';
import { useTranslation } from '../i18n/i18n-client';
import PreviousAnswersSummary from './ui/PreviousAnswersSummary';
import Button from './ui/Button';
import ReactionSelector from './ui/ReactionSelector';
import { useState, useEffect } from 'react';

export default function Step6() {
    const { formData, updateFormData, exportData, nextStep } = useFormContext();
    const { t } = useTranslation();

    // State for selected reactions - one per category + behavioral reactions
    const [selectedReactions, setSelectedReactions] = useState({
        gedanken: '',
        gefuehle: '',
        koerper: '',
        behavioral: [] // Array for multiple behavioral reactions (max 3)
    });

    // Initialize selected reactions from form data if they exist
    useEffect(() => {
        const newSelectedReactions = { ...selectedReactions };
        let hasChanges = false;

        if (formData.selectedReactionsForResults) {
            Object.assign(newSelectedReactions, formData.selectedReactionsForResults);
            hasChanges = true;
        }        // Handle gedanken, gefuehle, koerper with intensity-based logic
        ['gedanken', 'gefuehle', 'koerper'].forEach(category => {
            const reactions = formData[`${category}Reactions`] || [];
            const intensities = formData[`${category}ReactionsIntensities`] || {};

            if (reactions.length > 0 && !newSelectedReactions[category]) {
                // Create array of reaction objects with intensities
                const reactionObjects = reactions.map(reaction => ({
                    reaction,
                    intensity: intensities[reaction] || 0
                }));

                // If only one reaction, auto-select it
                if (reactionObjects.length === 1) {
                    newSelectedReactions[category] = reactionObjects[0].reaction;
                    hasChanges = true;
                }
                else {
                    // Find the highest intensity
                    const maxIntensity = Math.max(...reactionObjects.map(item => item.intensity));
                    const highestIntensityReactions = reactionObjects.filter(item => item.intensity === maxIntensity);

                    // Only auto-select if there's exactly one reaction with the highest intensity
                    if (highestIntensityReactions.length === 1) {
                        newSelectedReactions[category] = highestIntensityReactions[0].reaction;
                        hasChanges = true;
                    }
                    // If multiple reactions have the same highest intensity, don't auto-select - let user choose
                }
            }
        });

        // Handle behavioral reactions - always use checkboxes except when only one reaction
        const behavioralCategories = [
            { key: 'behaviorReactions', intensities: formData.behaviorReactionsIntensities || {} },
            { key: 'thoughtManagementReactions', intensities: formData.thoughtManagementReactionsIntensities || {} },
            { key: 'feelingManagementReactions', intensities: formData.feelingManagementReactionsIntensities || {} },
            { key: 'socialBehaviorReactions', intensities: formData.socialBehaviorReactionsIntensities || {} }
        ];

        const allBehavioralReactions = [];
        behavioralCategories.forEach(category => {
            const reactions = formData[category.key] || [];
            reactions.forEach(reaction => {
                allBehavioralReactions.push({
                    reaction,
                    intensity: category.intensities[reaction] || 0
                });
            });
        });

        if (allBehavioralReactions.length > 0) {
            if (!newSelectedReactions.behavioral || newSelectedReactions.behavioral.length === 0) {
                // If only one behavioral reaction, auto-select it
                if (allBehavioralReactions.length === 1) {
                    newSelectedReactions.behavioral = [allBehavioralReactions[0].reaction];
                    hasChanges = true;
                }
                // For all other cases (2 or more reactions), let user choose with checkboxes
                // Don't auto-select anything - always let user make selection
            }
        }

        if (hasChanges) {
            setSelectedReactions(newSelectedReactions);
        }
    }, [formData.selectedReactionsForResults,
    formData.gedankenReactions, formData.gefuehleReactions, formData.koerperReactions,
    formData.gedankenReactionsIntensities, formData.gefuehleReactionsIntensities, formData.koerperReactionsIntensities,
    formData.behaviorReactions, formData.thoughtManagementReactions, formData.feelingManagementReactions, formData.socialBehaviorReactions,
    formData.behaviorReactionsIntensities, formData.thoughtManagementReactionsIntensities, formData.feelingManagementReactionsIntensities, formData.socialBehaviorReactionsIntensities]);

    const handleReactionSelect = (category, reaction) => {
        setSelectedReactions(prev => ({
            ...prev,
            [category]: reaction
        }));
    };

    const handleDrawConnections = (e) => {
        e.preventDefault();

        // Save selected reactions to form data
        updateFormData('selectedReactionsForResults', selectedReactions);

        // Navigate to step 7 (connections drawing)
        nextStep();
    };

    const canSubmit = () => {
        // Check if at least one reaction is selected from each category that has reactions
        const categories = ['gedanken', 'gefuehle', 'koerper'];
        const categoryValidation = categories.every(category => {
            const reactions = formData[`${category}Reactions`] || [];
            return reactions.length === 0 || selectedReactions[category];
        });

        // Check behavioral reactions - if there are any, at least one should be selected
        const allBehavioralReactions = [
            ...(formData.behaviorReactions || []),
            ...(formData.thoughtManagementReactions || []),
            ...(formData.feelingManagementReactions || []),
            ...(formData.socialBehaviorReactions || [])
        ];
        const behavioralValidation = allBehavioralReactions.length === 0 ||
            (selectedReactions.behavioral && selectedReactions.behavioral.length > 0);

        // Ensure at least one reaction is selected overall
        const hasAtLeastOneSelection =
            selectedReactions.gedanken ||
            selectedReactions.gefuehle ||
            selectedReactions.koerper ||
            (selectedReactions.behavioral && selectedReactions.behavioral.length > 0);

        return categoryValidation && behavioralValidation && hasAtLeastOneSelection;
    };

    const renderReactionSelector = (category, title) => {
        const reactions = formData[`${category}Reactions`] || [];
        const intensities = formData[`${category}ReactionsIntensities`] || {};

        if (reactions.length === 0) return null;

        // If only one reaction, show it as auto-selected (display mode)
        if (reactions.length === 1) {
            const reaction = reactions[0];
            const items = [{
                reaction: reaction,
                intensity: intensities[reaction] || 0
            }];

            return (
                <ReactionSelector
                    key={category}
                    title={title}
                    items={items}
                    selectionType="display"
                    colorScheme="light-blue"
                    showIntensity={true}
                    showCategory={false}
                />
            );
        }

        // Create array of reaction objects with intensities
        const reactionObjects = reactions.map(reaction => ({
            reaction,
            intensity: intensities[reaction] || 0
        }));

        // Always show radio selection for multiple reactions
        let description;
        if (category === 'gedanken') {
            description = t('step6.selectOneReaction', 'Bitte wählen Sie den Gedanken aus, den Sie im Netzwerk anschauen möchten:');
        } else if (category === 'gefuehle') {
            description = t('step6.selectTwoReaction', 'Bitte wählen Sie das Gefühl aus, das Sie im Netzwerk anschauen möchten:');
        } else if (category === 'koerper') {
            description = t('step6.selectThreeReaction', 'Bitte wählen Sie die Körperempfindung aus, die Sie im Netzwerk anschauen möchten:');
        } else {
            description = t('step6.selectOneReaction', 'Please select one reaction that best represents this category for your results:');
        }

        return (
            <ReactionSelector
                key={category}
                title={title}
                description={description}
                items={reactionObjects}
                selectionType="radio"
                colorScheme="light-blue"
                selectedValues={selectedReactions[category]}
                onSelectionChange={(value) => handleReactionSelect(category, value)}
                inputName={`${category}-selection`}
                showIntensity={true}
                showCategory={false}
            />
        );
    };

    const renderBehavioralReactionsSelector = () => {
        // Gather all behavioral reactions from different categories
        const behavioralCategories = [
            { key: 'behaviorReactions', title: t('summary.behavior', 'Behavior'), intensities: formData.behaviorReactionsIntensities || {} },
            { key: 'thoughtManagementReactions', title: t('summary.thoughtManagement', 'Thought Management'), intensities: formData.thoughtManagementReactionsIntensities || {} },
            { key: 'feelingManagementReactions', title: t('summary.feelingManagement', 'Feeling Management'), intensities: formData.feelingManagementReactionsIntensities || {} },
            { key: 'socialBehaviorReactions', title: t('summary.socialBehavior', 'Social Behavior'), intensities: formData.socialBehaviorReactionsIntensities || {} }
        ];

        const allBehavioralReactions = [];
        behavioralCategories.forEach(category => {
            const reactions = formData[category.key] || [];
            reactions.forEach(reaction => {
                allBehavioralReactions.push({
                    reaction,
                    category: category.title,
                    intensity: category.intensities[reaction] || 0
                });
            });
        });

        if (allBehavioralReactions.length === 0) return null;

        // If only one behavioral reaction, show it as auto-selected
        if (allBehavioralReactions.length === 1) {
            return (
                <ReactionSelector
                    title={t('summary.behavioralReactions', 'Behavioral Reactions')}
                    items={allBehavioralReactions}
                    selectionType="display"
                    colorScheme="green"
                    showIntensity={true}
                    showCategory={true}
                />
            );
        }

        // For all other cases (2 or more reactions), use checkboxes for up to 3 selections
        const description = t('step6.selectBehavioralReactions', 'Please select up to 3 behavioral reactions for your results:');

        return (
            <ReactionSelector
                title={t('summary.behavioralReactions', 'Behavioral Reactions')}
                description={description}
                items={allBehavioralReactions}
                selectionType="checkbox"
                colorScheme="light-blue"
                selectedValues={selectedReactions.behavioral || []}
                onSelectionChange={(values) => setSelectedReactions(prev => ({ ...prev, behavioral: values }))}
                maxSelections={3}
                inputName="behavioral-selection"
                showIntensity={true}
                showCategory={true}
            />
        );
    };

    return (
        <>
            <h2 className="text-2xl font-bold mb-6 text-center">{t('step6.title', 'Summary & Review')}</h2>

            <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-sm text-gray-700">
                    {t('step6.description', 'Bitte überprüfen Sie Ihre Antworten und wählen diejenigen aus, die Sie im Netzwerk anschauen möchten.')}
                </p>
            </div>

            <PreviousAnswersSummary
                formData={formData}
                includeSteps={['situation']}
                currentStep={7} // Force to show situation by setting higher step number
                className="mb-6"
            />

            {/* Reaction Selection Sections */}
            {renderReactionSelector('gedanken', t('summary.gedanken', 'Gedanken'))}
            {renderReactionSelector('gefuehle', t('summary.gefuehle', 'Gefühle'))}
            {renderReactionSelector('koerper', t('summary.koerper', 'Körperempfindungen'))}

            {/* Behavioral Reactions Selection */}
            {renderBehavioralReactionsSelector()}

            <div className="flex justify-between items-center gap-4">
                <div className="flex gap-4">
                    <Button
                        onClick={handleDrawConnections}
                        disabled={!canSubmit()}
                        className="px-8 py-3 text-lg"
                        variant="primary"
                    >
                        {t('review.drawConnections', 'Draw Connections')}
                    </Button>
                </div>
            </div>
        </>
    );
}
