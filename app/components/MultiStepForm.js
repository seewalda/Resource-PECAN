'use client';

import { useFormContext } from './context/FormContext';
import StepIndicator from './ui/StepIndicator';
import StepIntro from './StepIntro';
import Step0 from './Step0';
import Step1 from './Step1';
import Step2 from './Step2';
import Step3 from './Step3';
import Step4 from './Step4';
import Step5 from './Step5';
import Step6 from './Step6';
import ConnectionsMap from './ConnectionsMap';
import FinalResult from './FinalResult';

export default function MultiStepForm() {
    const { currentStep, result } = useFormContext();

    return (
        <>
            {currentStep === -1 && (
                <div className="w-full bg-white rounded-lg p-6">
                    <Step0 />
                </div>
            )}

            {currentStep >= 0 && currentStep <= 6 && (
                <>
                    <div className="w-full bg-white rounded-lg p-6 mb-3">
                        <StepIndicator />
                    </div>
                    <div className="w-full bg-white rounded-lg p-6">
                        <div className="w-full max-w-lg mx-auto">
                            {currentStep === 0 && <StepIntro />}
                            {currentStep === 1 && <Step1 />}
                            {currentStep === 2 && <Step2 />}
                            {currentStep === 3 && <Step3 />}
                            {currentStep === 4 && <Step4 />}
                            {currentStep === 5 && <Step5 />}
                            {currentStep === 6 && <Step6 />}
                        </div>
                    </div>
                </>
            )}

            {currentStep === 7 && (
                <>
                    <div className="w-full bg-white rounded-lg p-6 mb-3">
                        <StepIndicator />
                    </div>
                    <div className="w-full bg-white rounded-lg p-6">
                        <ConnectionsMap />
                    </div>
                </>
            )}

            {currentStep === 8 && (
                <>
                    <div className="w-full bg-white rounded-lg p-6 mb-3">
                        <StepIndicator />
                    </div>
                    <div className="w-full bg-white rounded-lg p-6">
                        <FinalResult />
                    </div>
                </>
            )}
        </>
    );
}
