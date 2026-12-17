'use client';

import { useTranslation } from '../i18n/i18n-client';
import { useFormContext } from './context/FormContext';
import Button from './ui/Button';
import Image from 'next/image';

export default function StepIntro() {
    const { t } = useTranslation();
    const { nextStep } = useFormContext();

    return (
        <>

            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-4">
                    {t('stepIntro.title')}
                </h1>
            </div>

            <div className="bg-white p-8 rounded-xl border border-gray-200 mb-8">
                <Image
                    src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/${t('stepIntro.image', 'network-example.png')}`}
                    alt="Network Example"
                    width={400}
                    height={300}
                    className="w-full h-auto rounded-lg border border-gray-200"
                />
                <ul className="space-y-3 text-gray-700 mt-8">
                    <li className="flex items-start">
                        <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span>{t('step0.networkExplanation.point1')}</span>
                    </li>
                    <li className="flex items-start">
                        <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span>{t('step0.networkExplanation.point2')}</span>
                    </li>
                    <li className="flex items-start">
                        <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span>{t('step0.networkExplanation.point3')}</span>
                    </li>
                    <li className="flex items-start">
                        <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span>{t('step0.networkExplanation.point4')}</span>
                    </li>
                    <li className="flex items-start">
                        <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span>{t('step0.networkExplanation.point5')}</span>
                    </li>
                </ul>
            </div>

            <div className="flex justify-center">
                <Button
                    onClick={nextStep}
                    className="px-8 py-3 text-lg"
                    variant="primary"
                >
                    {t('common.next')}
                </Button>
            </div>
        </>
    );
}
