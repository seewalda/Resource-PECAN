'use client';

import { useFormContext } from './context/FormContext';
import { useTranslation } from '../i18n/i18n-client';
import PreviousAnswersSummary from './ui/PreviousAnswersSummary';
import StepNavigation from './ui/StepNavigation';
import ReactionCategory from './ui/ReactionCategory';

export default function Step3() {
    const { formData, updateFormData, nextStep, currentStep } = useFormContext();
    const { t } = useTranslation();

    const hasReactions = () => {
        return (formData.gefuehleReactions || []).length > 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (hasReactions()) {
            nextStep();
        }
    };

    return (
        <>
            <PreviousAnswersSummary
                formData={formData}
                includeSteps={['situation', 'gedanken', 'gefuehle']}
                currentStep={currentStep}
            />
            <form onSubmit={handleSubmit}>
                <ReactionCategory
                    category="gefuehleReactions"
                    label={t('step3.reactionsLabel', 'Reactions')}
                    infoText={t('step3.infoTitle')}
                    intensityLabel={t('step3.intensityLabel', 'Wie stark fühlen Sie sich durch dieses Gefühl belastet?')}
                    example={t('step3.reactionsExample', 'Add specific reactions...')}
                    formData={formData}
                    updateFormData={updateFormData}
                    maxItems={5}
                    placeholder={t('step3.addReactionPlaceholder', 'Enter a feeling reaction...')}
                    showReactionIntensity={true}
                />

                <StepNavigation
                    nextType="submit"
                    nextDisabled={!hasReactions()}
                />
            </form>
        </>
    );
}
