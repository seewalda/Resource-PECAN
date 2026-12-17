'use client';

import { useFormContext } from './context/FormContext';
import { useTranslation } from '../i18n/i18n-client';
import PreviousAnswersSummary from './ui/PreviousAnswersSummary';
import ReactionCategory from './ui/ReactionCategory';
import StepNavigation from './ui/StepNavigation';

export default function Step5() {
    const { formData, updateFormData, nextStep } = useFormContext();
    const { t } = useTranslation();

    const handleSubmit = (e) => {
        e.preventDefault();
        nextStep();
    };

    const canSubmit = () => {
        const categories = ['behaviorReactions', 'thoughtManagementReactions', 'feelingManagementReactions', 'socialBehaviorReactions'];
        const totalSelected = categories.reduce((total, category) => {
            return total + (formData[category] || []).length;
        }, 0);
        return totalSelected > 0;
    };

    return (
        <>
            <PreviousAnswersSummary
                formData={formData}
                includeSteps={['situation', 'gedanken', 'gefuehle', 'koerper']}
                currentStep={7} // Force to show all previous steps by setting higher step number
            />

            <h2 className="text-2xl font-bold mb-6 text-center">{t('step5.title', 'Behavioral Reactions')}</h2>
            <p className="text-lg text-gray-700 mb-6 text-center">
                {t('step5.infoTitle', 'Choose the reactions that best describe your behavioral responses')}
            </p>

            <form onSubmit={handleSubmit}>
                <ReactionCategory
                    category="behaviorReactions"
                    label={t('step5.behaviorLabel', 'Behavior Reactions')}
                    intensityLabel={t('step5.intensityLabel', 'How frequently do you show these reactions?')}
                    maxLabel={t('connections.maxIntensityV2')}
                    example={t('step5.behaviorExample', 'Add specific behavioral reactions...')}
                    formData={formData}
                    updateFormData={updateFormData}
                    maxItems={3}
                    placeholder={t('step5.behaviorPlaceholder', 'Enter a behavioral reaction...')}
                    showReactionIntensity={true}
                    checkCrossCategoryDuplicates={true}
                    crossCategoryCheck={['thoughtManagementReactions', 'feelingManagementReactions', 'socialBehaviorReactions']}
                />

                <ReactionCategory
                    category="thoughtManagementReactions"
                    label={t('step5.thoughtManagementLabel', 'Thought Management')}
                    intensityLabel={t('step5.intensityLabel', 'How frequently do you show these reactions?')}
                    maxLabel={t('connections.maxIntensityV2')}
                    example={t('step5.thoughtManagementExample', 'Add specific thought management strategies...')}
                    formData={formData}
                    updateFormData={updateFormData}
                    maxItems={3}
                    placeholder={t('step5.thoughtManagementPlaceholder', 'Enter a thought management reaction...')}
                    showReactionIntensity={true}
                    checkCrossCategoryDuplicates={true}
                    crossCategoryCheck={['behaviorReactions', 'feelingManagementReactions', 'socialBehaviorReactions']}
                />

                <ReactionCategory
                    category="feelingManagementReactions"
                    label={t('step5.feelingManagementLabel', 'Feeling Management')}
                    intensityLabel={t('step5.intensityLabel', 'How frequently do you show these reactions?')}
                    maxLabel={t('connections.maxIntensityV2')}
                    example={t('step5.feelingManagementExample', 'Add specific feeling management strategies...')}
                    formData={formData}
                    updateFormData={updateFormData}
                    maxItems={3}
                    placeholder={t('step5.feelingManagementPlaceholder', 'Enter a feeling management reaction...')}
                    showReactionIntensity={true}
                    checkCrossCategoryDuplicates={true}
                    crossCategoryCheck={['behaviorReactions', 'thoughtManagementReactions', 'socialBehaviorReactions']}
                />

                <ReactionCategory
                    category="socialBehaviorReactions"
                    label={t('step5.socialBehaviorLabel', 'Social Behavior')}
                    intensityLabel={t('step5.intensityLabel', 'How frequently do you show these reactions?')}
                    maxLabel={t('connections.maxIntensityV2')}
                    example={t('step5.socialBehaviorExample', 'Add specific social behavioral reactions...')}
                    formData={formData}
                    updateFormData={updateFormData}
                    maxItems={3}
                    placeholder={t('step5.socialBehaviorPlaceholder', 'Enter a social behavioral reaction...')}
                    showReactionIntensity={true}
                    checkCrossCategoryDuplicates={true}
                    crossCategoryCheck={['behaviorReactions', 'thoughtManagementReactions', 'feelingManagementReactions']}
                />

                <StepNavigation
                    nextType="submit"
                    nextDisabled={!canSubmit()}
                />
            </form>
        </>
    );
}
