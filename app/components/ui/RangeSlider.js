'use client';

import { useTranslation } from '../../i18n/i18n-client';

export default function RangeSlider({
    id,
    label,
    value,
    onChange,
    min = 1,
    max = 10,
    step = 1,
    className = "w-full cursor-pointer",
    showValue = true,
    showMinMaxLabels = true,
    minLabel,
    maxLabel
}) {
    const { t } = useTranslation();

    // Calculate the percentage for the filled portion
    const percentage = ((value - min) / (max - min)) * 100;

    // Use provided labels or fall back to translations
    const displayMinLabel = minLabel || t('connections.minIntensity', 'gar nicht');
    const displayMaxLabel = maxLabel || t('connections.maxIntensity', 'sehr stark');

    return (
        <>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">
                {label}
            </label>
            {showMinMaxLabels && (
                <div className="flex items-center gap-2 w-full">
                    <span className="text-sm text-nowrap min-w-fit">{displayMinLabel}</span>
                    <input
                        type="range"
                        id={id}
                        className={`flex-1 range-slider cursor-pointer`}
                        min={min}
                        max={max}
                        step={step}
                        value={value}
                        onChange={onChange}
                        style={{
                            background: `linear-gradient(to right, #2563eb ${percentage}%, #d1d5db ${percentage}%)`
                        }}
                    />
                    <span className="text-sm text-nowrap min-w-fit">{displayMaxLabel}</span>
                </div>
            )}
            {!showMinMaxLabels && (
                <input
                    type="range"
                    id={id}
                    className={`${className} range-slider`}
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={onChange}
                    style={{
                        background: `linear-gradient(to right, #3b8bbe ${percentage}%, #d1d5db ${percentage}%)`
                    }}
                />
            )}

            {/* Show current value underneath the slider */}
            {showValue && (
                <div className="text-center">
                    <span className="text-sm font-medium text-gray-700">
                        {value}/{max}
                    </span>
                </div>
            )}
        </>
    );
}