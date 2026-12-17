'use client';

import { useFormContext } from '../context/FormContext';
import { useTranslation } from '../../i18n/i18n-client';

export default function StepIndicator() {
    const { currentStep, goToStep, formData } = useFormContext();
    const { t } = useTranslation();
    const totalSteps = 9;

    // Check if a step is accessible based on form completion
    const isStepAccessible = (step) => {
        if (step === 0) return true; // StepIntro always accessible after welcome
        if (step === 1) return true; // Problem step always accessible after intro
        if (step === 2) return formData.situation.trim() !== '';
        if (step === 3) return formData.situation.trim() !== '' && (formData.gedankenReactions || []).length > 0;
        if (step === 4) return formData.situation.trim() !== '' && (formData.gedankenReactions || []).length > 0 && (formData.gefuehleReactions || []).length > 0;
        if (step === 5) return formData.situation.trim() !== '' && (formData.gedankenReactions || []).length > 0 && (formData.gefuehleReactions || []).length > 0 && (formData.koerperReactions || []).length > 0;
        if (step === 6) {
            // Step 6 requires at least one behavioral reaction to be selected
            const hasBehaviorReactions = (formData.behaviorReactions || []).length > 0 ||
                (formData.thoughtManagementReactions || []).length > 0 ||
                (formData.feelingManagementReactions || []).length > 0 ||
                (formData.socialBehaviorReactions || []).length > 0;
            return formData.situation.trim() !== '' && (formData.gedankenReactions || []).length > 0 && (formData.gefuehleReactions || []).length > 0 && (formData.koerperReactions || []).length > 0 && hasBehaviorReactions;
        }
        if (step === 7) {
            // Step 7 requires that reactions have been selected for results in Step 6
            return formData.selectedReactionsForResults && (
                formData.selectedReactionsForResults.gedanken ||
                formData.selectedReactionsForResults.gefuehle ||
                formData.selectedReactionsForResults.koerper ||
                (formData.selectedReactionsForResults.behavioral && formData.selectedReactionsForResults.behavioral.length > 0)
            );
        }
        if (step === 8) {
            // Step 8 (Connections) is accessible once step 7 is accessible
            return isStepAccessible(7);
        }
        if (step === 9) {
            // Step 9 (Final Results) is accessible once step 8 is accessible
            return isStepAccessible(8);
        }
        return false;
    };

    const handleStepClick = (step) => {
        // Only allow navigation to accessible steps
        if (isStepAccessible(step)) {
            goToStep(step);
        }
    };

    const getStepClasses = (step) => {
        const isAccessible = isStepAccessible(step);
        const baseClasses = 'flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 focus:outline-none focus:ring-2';

        if (!isAccessible) {
            return `${baseClasses} bg-gray-100 text-gray-400 cursor-not-allowed`;
        }

        const clickableClasses = `${baseClasses} cursor-pointer hover:scale-105`;

        if (currentStep === step) {
            return `${clickableClasses} text-white shadow-lg`;
        }
        if (currentStep > step) {
            return `${clickableClasses} text-white`;
        }
        return `${clickableClasses} bg-gray-200 text-gray-700 hover:bg-gray-300`;
    };

    const getStepStyle = (step) => {
        const isAccessible = isStepAccessible(step);

        if (!isAccessible) {
            return {};
        }

        if (currentStep === step) {
            return {
                backgroundColor: '#3b8bbe',
                '--tw-ring-color': '#3b8bbe'
            };
        }
        if (currentStep > step) {
            return {
                backgroundColor: '#5ba3d1'
            };
        }
        return {};
    };

    return (
        <div className="w-full">
            <div className="flex items-center justify-between mx-2 gap-3">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((step) => {
                    const stepTitle = step === 0 ? t('stepIntro.shortTitle') : t(`step${step}.shortTitle`);
                    return (
                        <div key={step} className="flex flex-col items-center min-w-0 flex-1 mx-1">
                            <button
                                onClick={() => handleStepClick(step)}
                                className={getStepClasses(step)}
                                style={getStepStyle(step)}
                                disabled={!isStepAccessible(step)}
                                title={
                                    isStepAccessible(step)
                                        ? t('common.goToStep', 'Go to step') + ' ' + step + ': ' + stepTitle
                                        : t('common.stepNotAccessible', 'Complete previous steps first')
                                }
                                onMouseEnter={(e) => {
                                    if (!e.target.disabled && currentStep > step) {
                                        e.target.style.backgroundColor = '#4897c7';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!e.target.disabled && currentStep > step) {
                                        e.target.style.backgroundColor = '#5ba3d1';
                                    }
                                }}
                            >
                                {currentStep > step ? (
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                    </svg>
                                ) : (
                                    step + 1
                                )}
                            </button>
                            <span className="mt-2 text-[10px] text-center whitespace-nowrap w-full overflow-visible">
                                {stepTitle}
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="relative mt-2">
                <div className="absolute top-1/2 left-0 transform -translate-y-1/2 w-full h-1 bg-gray-200"></div>
                <div
                    className="absolute top-1/2 left-0 transform -translate-y-1/2 h-1 transition-all duration-300"
                    style={{
                        width: `${Math.min((currentStep / (totalSteps - 1)) * 100, 100)}%`,
                        backgroundColor: '#3b8bbe'
                    }}
                ></div>
            </div>
        </div>
    );
}
