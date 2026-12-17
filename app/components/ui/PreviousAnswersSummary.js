'use client';

import { useTranslation } from '../../i18n/i18n-client';
import ReactionBlock from './ReactionBlock';

export default function PreviousAnswersSummary({ formData, includeSteps = [], className = '', currentStep }) {
    const { t } = useTranslation();

    if (includeSteps.length === 0) {
        return null;
    }

    // Define which step number each step key corresponds to
    const stepNumbers = {
        'situation': 1,
        'gedanken': 2,
        'gefuehle': 3,
        'koerper': 4,
        'behavior': 5,
        'reactions': 5
    };

    // Filter includeSteps to only show completed steps
    const completedSteps = includeSteps.filter(stepKey => {
        const stepNumber = stepNumbers[stepKey];
        return stepNumber && stepNumber < currentStep;
    });

    if (completedSteps.length === 0) {
        return null;
    }

    const getReactionSectionTitle = (stepKey) => {
        const titleMap = {
            'situation': t('step1.shortTitle', 'Problem'),
            'gedanken': t('summary.gedanken', 'Gedanken'),
            'gefuehle': t('summary.gefuehle', 'Gefühle'),
            'koerper': t('summary.koerper', 'Körperempfindungen')
        };
        return titleMap[stepKey] || t('step1.shortTitle', 'Problem');
    };

    const renderStep = (stepKey) => {
        if (stepKey === 'situation') {
            if (formData.situation?.trim()) {
                return (
                    <div key={stepKey} className="mt-3">
                        <p className="font-bold text-sm text-gray-500">
                            {getReactionSectionTitle(stepKey)}
                        </p>
                        <p className="text-sm text-gray-700 mb-3">
                            {formData.situation}
                        </p>
                    </div>
                );
            }
        }

        if (['gedanken', 'gefuehle', 'koerper'].includes(stepKey)) {
            const reactionsKey = `${stepKey}Reactions`;
            const reactionsIntensitiesKey = `${stepKey}ReactionsIntensities`;
            const reactions = formData[reactionsKey] || [];
            const reactionIntensities = formData[reactionsIntensitiesKey] || {};

            if (reactions.length > 0) {
                return (
                    <ReactionBlock
                        key={stepKey}
                        title={getReactionSectionTitle(stepKey)}
                        reactions={reactions}
                        intensities={reactionIntensities}
                    />
                );
            }
        }

        if (stepKey === 'behavior') {
            const current = formData.currentReactions || [];
            const fresh = formData.newReactions || [];

            if (current.length > 0 || fresh.length > 0) {
                // Show the classification from step 5 next to each current reaction
                const currentIntensities = formData.currentReactionsIntensities || {};
                const currentLabels = current.map(reaction => {
                    const type = formData.reactionHelpfulness?.[reaction];
                    return type ? `${reaction} (${t(`summary.reactionTypes.${type}`)})` : reaction;
                });
                const currentLabelIntensities = Object.fromEntries(
                    current.map((reaction, i) => [currentLabels[i], currentIntensities[reaction]])
                );

                return (
                    <div key={stepKey} className="mt-3">
                        <p className="font-bold text-sm text-gray-500">
                            {t('summary.behavioralReactions', 'Reaktionen')}
                        </p>
                        <ReactionBlock
                            title={t('summary.currentReactions') + ':'}
                            reactions={currentLabels}
                            intensities={currentLabelIntensities}
                            className="ml-4"
                            titleSize="xs"
                        />
                        <ReactionBlock
                            title={t('summary.newReactions') + ':'}
                            reactions={fresh}
                            intensities={formData.newReactionsIntensities || {}}
                            className="ml-4"
                            titleSize="xs"
                        />
                    </div>
                );
            }
        }
        return null;
    };

    return (
        <div className={`mb-6 p-4 bg-gray-50 rounded-lg ${className}`}>
            {completedSteps.map(stepKey => renderStep(stepKey))}
        </div>
    );
}
