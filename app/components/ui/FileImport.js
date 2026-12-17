'use client';

import React, { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from '../../i18n/i18n-client';
import Button from './Button';
import { validateImportData, sanitizeImportData } from '../../utils/dataValidation';

const FileImport = ({ onImport, disabled = false }) => {
    const { t } = useTranslation();
    const fileInputRef = useRef(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [warnings, setWarnings] = useState([]);

    const handleFileSelect = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setIsLoading(true);
        setError(null);
        setWarnings([]);

        try {
            // Check file type
            if (!file.name.toLowerCase().endsWith('.json')) {
                throw new Error(t('import.invalidFileType', 'Please select a JSON file'));
            }

            // Check file size (max 1MB)
            if (file.size > 1 * 1024 * 1024) {
                throw new Error(t('import.fileTooLarge', 'File is too large. Maximum size is 1MB'));
            }

            // Read file content
            const fileContent = await readFileAsText(file);

            // Parse JSON
            let data;
            try {
                data = JSON.parse(fileContent);
            } catch (parseError) {
                console.error('JSON parse error:', parseError);
                throw new Error(t('import.invalidJSON', 'Invalid JSON file format'));
            }

            // Validate data structure
            const validation = validateImportData(data);

            if (!validation.isValid) {
                throw new Error(
                    t('import.validationError', 'Invalid file format') +
                    ':\n' + validation.errors.join('\n')
                );
            }

            // Show warnings if any
            if (validation.warnings.length > 0) {
                setWarnings(validation.warnings);
            }

            // Sanitize and import data
            const sanitizedData = sanitizeImportData(data);
            await onImport(sanitizedData);

        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const readFileAsText = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error(t('import.readError', 'Error reading file')));
            reader.readAsText(file);
        });
    };

    const clearError = () => {
        setError(null);
        setWarnings([]);
    };

    return (
        <div className="space-y-4">
            {/* File input button */}
            <Button
                onClick={handleFileSelect}
                disabled={disabled || isLoading}
                variant="secondary"
                className="w-full"
            >
                {isLoading ? (
                    <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                        {t('import.loading', 'Loading...')}
                    </span>
                ) : (
                    t('import.selectFile', 'Import Saved Data')
                )}
            </Button>

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />

            {/* Error display */}
            {error && (
                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h4 className="text-sm font-medium text-red-800 mb-1">
                                {t('import.error', 'Import Error')}
                            </h4>
                            <p className="text-sm text-red-700 whitespace-pre-line">
                                {error}
                            </p>
                        </div>
                        <button
                            onClick={clearError}
                            className="text-red-400 hover:text-red-600 ml-4"
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}

            {/* Warnings display */}
            {warnings.length > 0 && !error && (
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h4 className="text-sm font-medium text-yellow-800 mb-1">
                                {t('import.warnings', 'Import Warnings')}
                            </h4>
                            <ul className="text-sm text-yellow-700 space-y-1">
                                {warnings.map((warning) => (
                                    <li key={warning}>• {warning}</li>
                                ))}
                            </ul>
                        </div>
                        <button
                            onClick={() => setWarnings([])}
                            className="text-yellow-400 hover:text-yellow-600 ml-4"
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}

            {/* File format info */}
            <div className="text-xs text-gray-500 space-y-1">
                <p>{t('import.supportedFormat', 'Supported format: JSON files (.json)')}</p>
                <p>{t('import.maxSize', 'Maximum file size: 10MB')}</p>
            </div>
        </div>
    );
};

FileImport.propTypes = {
    onImport: PropTypes.func.isRequired,
    disabled: PropTypes.bool
};

export default FileImport;
