'use client';

import { useFormContext } from '../context/FormContext';
import { useTranslation } from '../../i18n/i18n-client';
import Button from './Button';
import PropTypes from 'prop-types';

export default function StepNavigation({
    onPrevious,
    onNext,
    onSubmit,
    showPrevious = true,
    showNext = true,
    nextDisabled = false,
    nextText,
    previousText,
    nextType = "button",
    nextVariant = "primary",
    previousVariant = "secondary",
    className = ""
}) {
    const { prevStep, nextStep, currentStep, goToStep, result } = useFormContext();
    const { t } = useTranslation();

    const cameFromResults = result === true && currentStep < 7;

    const handlePrevious = () => {
        if (onPrevious) {
            onPrevious();
        } else {
            prevStep();
        }
    };

    const handleNext = () => {
        if (onNext) {
            onNext();
        } else if (onSubmit) {
            onSubmit();
        } else {
            nextStep();
        }
    };

    const handleBackToResults = () => {
        goToStep(7);
    };

    return (
        <>
            <hr className="border-gray-200 my-8" />
            <div className={`flex justify-between ${className}`}>
                <div className="flex gap-3">
                    {showPrevious && (
                        <Button
                            type="button"
                            variant={previousVariant}
                            onClick={handlePrevious}
                        >
                            {previousText || t('common.previous')}
                        </Button>
                    )}
                    {cameFromResults && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleBackToResults}
                        >
                            {t('common.back')}
                        </Button>
                    )}
                </div>

                {(!showPrevious && !cameFromResults) && <div></div>}

                {showNext && (
                    <Button
                        type={nextType}
                        variant={nextVariant}
                        onClick={nextType === "button" ? handleNext : undefined}
                        disabled={nextDisabled}
                    >
                        {nextText || t('common.next')}
                    </Button>
                )}
            </div>
        </>
    );
}

StepNavigation.propTypes = {
    onPrevious: PropTypes.func,
    onNext: PropTypes.func,
    onSubmit: PropTypes.func,
    showPrevious: PropTypes.bool,
    showNext: PropTypes.bool,
    nextDisabled: PropTypes.bool,
    nextText: PropTypes.string,
    previousText: PropTypes.string,
    nextType: PropTypes.oneOf(['button', 'submit']),
    nextVariant: PropTypes.string,
    previousVariant: PropTypes.string,
    className: PropTypes.string
};
