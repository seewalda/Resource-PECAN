'use client';

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enTranslation from './locales/en';
import deTranslation from './locales/de';

// Only initialize once
if (!i18n.isInitialized) {
    i18n
        .use(LanguageDetector)
        .use(initReactI18next)
        .init({
            resources: {
                en: {
                    translation: enTranslation
                },
                de: {
                    translation: deTranslation
                }
            },
            fallbackLng: 'de',
            debug: process.env.NODE_ENV === 'development',
            interpolation: {
                escapeValue: false, // not needed for react as it escapes by default
            }
        });
}

export default i18n;
