'use client';

import { useTranslation } from '../../i18n/i18n-client';

export default function LanguageSwitcher() {
    const { i18n } = useTranslation();

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    return (
        <div className="flex items-center space-x-2">
            <button
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${i18n.language === 'en'
                    ? 'bg-sky-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                onClick={() => changeLanguage('en')}
                aria-label="Switch to English"
            >
                🇺🇸 EN
            </button>
            <button
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${i18n.language === 'de'
                    ? 'bg-sky-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                onClick={() => changeLanguage('de')}
                aria-label="Switch to German"
            >
                🇩🇪 DE
            </button>
        </div>
    );
}