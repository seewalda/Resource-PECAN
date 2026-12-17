'use client';

import { useFormContext } from './context/FormContext';
import { useTranslation } from '../i18n/i18n-client';
import Textarea from './ui/Textarea';
import StepNavigation from './ui/StepNavigation';

export default function Step1() {
    const { formData, updateFormData, nextStep } = useFormContext();
    const { t } = useTranslation();

    const handleSubmit = (e) => {
        e.preventDefault();
        nextStep();
    };

    return (
        <>
            <h2 className="text-2xl font-bold mb-6 text-center">{t('step1.title')}</h2>
            <p className="text-lg text-gray-700 mb-4 text-center">
                {t('step1.infoTitle')}
            </p>
            <form onSubmit={handleSubmit}>
                <Textarea
                    id="situation"
                    label={t('step1.situationLabel')}
                    helpText={t('step1.situationExample')}
                    value={formData.situation}
                    onChange={(e) => updateFormData('situation', e.target.value)}
                    placeholder={t('step1.situationPlaceholder')}
                />

                <StepNavigation
                    showPrevious={false}
                    nextType="submit"
                />
            </form >
        </>
    );
}
