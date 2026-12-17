'use client';

import { useEffect } from 'react';
import i18next from 'i18next';
import { initReactI18next, useTranslation as useTranslationOrg } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import resourcesToBackend from 'i18next-resources-to-backend';
import enTranslation from './locales/en';
import deTranslation from './locales/de';

// Initialize i18next for the client side
i18next
    .use(initReactI18next)
    .use(LanguageDetector)
    .use(resourcesToBackend((language, namespace) => {
        if (language === 'en') return enTranslation;
        if (language === 'de') return deTranslation;
        return null;
    }))
    .init({
        lng: 'de',
        fallbackLng: 'de',
        ns: ['translation'],
        defaultNS: 'translation',
        interpolation: {
            escapeValue: false,
        },
    });

export function useTranslation() {
    const { t, i18n } = useTranslationOrg();

    // Ensure changeLanguage is available
    const fixedI18n = {
        ...i18n,
        changeLanguage: (lang) => {
            if (typeof i18n.changeLanguage === 'function') {
                return i18n.changeLanguage(lang);
            } else {
                // Fallback if changeLanguage is not available
                i18next.changeLanguage(lang);
                return Promise.resolve();
            }
        }
    };

    return { t, i18n: fixedI18n };
}

export default i18next;
