'use client';

import React, { useState, useEffect } from 'react';
import { useFormContext } from './context/FormContext';
import { useTranslation } from '../i18n/i18n-client';
import dynamic from 'next/dynamic';

// Dynamic import with more explicit configuration
const ConnectionsMapClient = dynamic(
    () => import('./ConnectionsMapClient').then((mod) => ({ default: mod.default })),
    {
        ssr: false,
        loading: () => {
            // Using a simple component that can use the translation hook
            const LoadingComponent = () => {
                const { t } = useTranslation();
                return (
                    <div className="w-full h-96 bg-gray-50 rounded-lg flex items-center justify-center">
                        <div className="text-gray-500">{t('loading.networkVisualization')}</div>
                    </div>
                );
            };
            return <LoadingComponent />;
        }
    }
);

export default function ConnectionsMap() {
    const { formData, connections, updateConnections, exportData, setResultScreen, setCurrentStep, nextStep } = useFormContext();
    const [isClient, setIsClient] = useState(false);

    // Ensure component only renders on client
    useEffect(() => {
        setIsClient(true);
    }, []);

    // Custom back handler to go back to Step 6
    const handleBack = () => {
        setResultScreen(null); // Clear result state
        setCurrentStep(6); // Go back to Step 6
    };

    // Don't render ReactFlow components on server
    if (!isClient) {
        return (
            <div className="h-screen flex flex-col">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 mb-4">
                        Network Connections
                    </h1>
                    <p className="text-lg text-gray-600 mb-4">
                        Draw connections between elements to visualize relationships. Click on connections to adjust their intensity.
                    </p>
                </div>
                <div className="flex-1 border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center">
                    <div className="text-gray-500">Loading network visualization...</div>
                </div>
            </div>
        );
    }

    return (<ConnectionsMapClient
        formData={formData}
        connections={connections}
        updateConnections={updateConnections}
        exportData={exportData}
        prevStep={handleBack}
        nextStep={nextStep} // Go to step 8 (Final Results)
    />
    );
}