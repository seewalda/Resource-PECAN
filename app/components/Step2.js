'use client';

import { useFormContext } from './context/FormContext';
import { useTranslation } from '../i18n/i18n-client';
import PreviousAnswersSummary from './ui/PreviousAnswersSummary';
import StepNavigation from './ui/StepNavigation';
import ReactionCategory from './ui/ReactionCategory';

export default function Step2() {
    const { formData, updateFormData, nextStep, currentStep } = useFormContext();
    const { t } = useTranslation();

    const hasReactions = () => {
        return (formData.gedankenReactions || []).length > 0;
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
                includeSteps={['situation']}
                currentStep={currentStep}
            />
            <form onSubmit={handleSubmit}>
                <ReactionCategory
                    category="gedankenReactions"
                    label={t('step2.reactionsLabel', 'Reactions')}
                    infoText={t('step2.infoTitle')}
                    intensityLabel={t('step2.intensityLabel', 'Wie stark fühlen Sie sich durch diesen Gedanken belastet?')}
                    example={t('step2.reactionsExample', 'Add specific reactions...')}
                    formData={formData}
                    updateFormData={updateFormData}
                    maxItems={5}
                    placeholder={t('step2.addReactionPlaceholder', 'Enter a thought reaction...')}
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
