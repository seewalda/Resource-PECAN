'use client';

import { useFormContext } from './context/FormContext';
import { useTranslation } from '../i18n/i18n-client';
import PreviousAnswersSummary from './ui/PreviousAnswersSummary';
import StepNavigation from './ui/StepNavigation';
import ReactionCategory from './ui/ReactionCategory';

export default function Step4() {
    const { formData, updateFormData, nextStep, currentStep } = useFormContext();
    const { t } = useTranslation();

    const hasReactions = () => {
        return (formData.koerperReactions || []).length > 0;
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
                includeSteps={['situation', 'gedanken', 'gefuehle', 'koerper']}
                currentStep={currentStep}
            />
            <form onSubmit={handleSubmit}>

                <ReactionCategory
                    category="koerperReactions"
                    label={t('step4.reactionsLabel', 'Reactions')}
                    infoText={t('step4.infoTitle')}
                    intensityLabel={t('step4.intensityLabel', 'Wie stark fühlen Sie sich durch diese Körperempfindung belastet?')}
                    example={t('step4.reactionsExample', 'Add specific reactions...')}
                    formData={formData}
                    updateFormData={updateFormData}
                    maxItems={5}
                    placeholder={t('step4.addReactionPlaceholder', 'Enter a body reaction...')}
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
