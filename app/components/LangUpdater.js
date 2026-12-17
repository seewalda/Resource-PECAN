'use client';

import { useEffect, useState } from 'react';
import i18next, { useTranslation } from '../i18n/i18n-client';

export default function LangUpdater() {
    const { i18n } = useTranslation();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    useEffect(() => {
        if (!isClient) return;

        const updateLangAttribute = (lng) => {
            document.documentElement.lang = lng;
        };

        updateLangAttribute(i18n.language);

        const handleLanguageChange = (lng) => {
            updateLangAttribute(lng);
        };

        if (i18next && typeof i18next.on === 'function') {
            i18next.on('languageChanged', handleLanguageChange);
        }

        return () => {
            if (i18next && typeof i18next.off === 'function') {
                i18next.off('languageChanged', handleLanguageChange);
            }
        };
    }, [i18n, isClient]);

    return null;
}
