'use client';

import { useFormContext } from './context/FormContext';
import { useTranslation } from '../i18n/i18n-client';
import Button from './ui/Button';
import FileImport from './ui/FileImport';
import { useState } from 'react';
import { useIsEmbedded } from '../utils/sosciBridge';

// In SoSci (eingebettet) "Vorheriges Netzwerk fortsetzen" ausblenden. Auf false setzen, um es wieder anzuzeigen.
const HIDE_IMPORT_WHEN_EMBEDDED = true;

export default function Step0() {
    const { nextStep, importData } = useFormContext();
    const { t } = useTranslation();
    const embedded = useIsEmbedded();
    const showImport = !HIDE_IMPORT_WHEN_EMBEDDED || embedded === false;
    const [importSuccess, setImportSuccess] = useState(false);
    const [importError, setImportError] = useState(null);

    const handleImport = async (data) => {
        try {
            const result = await importData(data);
            if (result.success) {
                setImportSuccess(true);
                setImportError(null);
            } else {
                setImportError(result.error);
                setImportSuccess(false);
            }
            return result;
        } catch (error) {
            const errorMessage = error.message || 'Failed to import data';
            setImportError(errorMessage);
            setImportSuccess(false);
            return { success: false, error: errorMessage };
        }
    };

    const handleStartFresh = () => {
        setImportSuccess(false);
        setImportError(null);
        nextStep();
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                    {t('step0.title', 'Welcome to Network Theory Questionnaire')}
                </h1>
                <p className="text-lg text-gray-600">
                    {t('step0.subtitle', 'Choose how you would like to start your session')}
                </p>
            </div>

            <div className={`grid grid-cols-1 ${showImport ? 'md:grid-cols-2' : ''} gap-6 mb-8`}>
                {showImport && (
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-center mb-4">
                        <div className="w-12 h-12 bg-sky-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                            <span className="text-2xl">📥</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                            {t('step0.importTitle', 'Continue Previous Session')}
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                            {t('step0.importDescription', 'Import a previously saved session to continue where you left off')}
                        </p>
                    </div>

                    <FileImport
                        onImport={handleImport}
                        disabled={importSuccess}
                    />

                    {importError && (
                        <div className="mt-4 p-3 bg-red-50 text-red-800 rounded-md text-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <span className="font-medium">{t('import.error')}: </span>
                                    <span>{importError}</span>
                                </div>
                                <button
                                    onClick={() => setImportError(null)}
                                    className="text-red-400 hover:text-red-600"
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                )}

                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-center mb-4">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                            <span className="text-2xl">🆕</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                            {t('step0.freshTitle', 'Start New Session')}
                        </h3>
                        <p className="text-sm text-gray-600 mb-6">
                            {t('step0.freshDescription', 'Begin a completely new questionnaire from the beginning')}
                        </p>
                    </div>

                    <Button
                        onClick={handleStartFresh}
                        variant="primary"
                        className="w-full"
                        disabled={importSuccess}
                    >
                        {t('step0.startButton', 'Start New Session')}
                    </Button>

                    <div className="mt-4 text-xs text-gray-500 text-center">
                        <p>{t('step0.freshNote', 'You can save your progress at any time during the session')}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
