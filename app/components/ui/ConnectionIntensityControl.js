'use client';

import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from '../../i18n/i18n-client';
import RangeSlider from './RangeSlider';

// Separate component for edge intensity control
const ConnectionIntensityControl = ({ edge, onIntensityChange }) => {
    const { t } = useTranslation();
    const [intensity, setIntensity] = useState(edge?.data?.intensity || 1);

    // Update intensity when edge changes
    useEffect(() => {
        if (edge?.data?.intensity !== undefined) {
            setIntensity(edge.data.intensity);
        }
    }, [edge?.data?.intensity]);

    const handleChange = (newIntensity) => {
        setIntensity(newIntensity);
        onIntensityChange(newIntensity);
    };

    const getIntensityDescription = (intensity) => {
        if (intensity <= 3) return t('connections.weakConnection', 'Weak Connection');
        if (intensity <= 6) return t('connections.moderateConnection', 'Moderate Connection');
        return t('connections.strongConnection', 'Strong Connection');
    };

    if (!edge) return null;

    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
                {t('connections.adjustIntensity', 'Adjust Connection Intensity')}
            </h3>
            <RangeSlider
                id="connection-intensity"
                label={`${t('connections.intensity', 'Intensity')}: ${intensity} - ${getIntensityDescription(intensity)}`}
                value={intensity}
                onChange={(e) => handleChange(parseInt(e.target.value))}
                min={1}
                max={10}
                step={1}
                showValue={false}
                showMinMaxLabels={true}
                className="w-full cursor-pointer"
                minLabel={t('connections.minIntensity', 'gar nicht')}
                maxLabel={t('connections.maxIntensityV2', 'immer')}
            />
            <p className="text-xs text-gray-500 mt-2">
                {t('connections.intensityHelp', 'Höhere Werte zeigen stärkere Verbindung zwischen Elementen an.')}
            </p>
        </div>
    );
};

ConnectionIntensityControl.propTypes = {
    edge: PropTypes.shape({
        data: PropTypes.shape({
            intensity: PropTypes.number
        })
    }),
    onIntensityChange: PropTypes.func.isRequired
};

export default ConnectionIntensityControl;
