'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';
import Button from './Button';
import RangeSlider from './RangeSlider';
import { useTranslation } from '../../i18n/i18n-client';

const ReactionCategory = ({
    category,
    label,
    infoText, // New prop for intro text
    example,
    formData,
    updateFormData,
    maxItems = 5,
    placeholder,
    showReactionIntensity = false,
    intensityLabel, // Custom label for the intensity slider
    minLabel, // Custom min label for the intensity slider
    maxLabel, // Custom max label for the intensity slider
    checkCrossCategoryDuplicates = false,
    crossCategoryCheck = [],
    onRemove // Optional: called with the removed reaction, e.g. to clean up related data
}) => {
    const { t } = useTranslation();
    const [newReaction, setNewReaction] = useState('');

    const currentReactions = formData[category] || [];
    const reactionIntensities = formData[`${category}Intensities`] || {};

    // Check if the current input is a duplicate within this category
    const isDuplicateInCategory = newReaction.trim() &&
        currentReactions.some(reaction =>
            reaction.toLowerCase() === newReaction.trim().toLowerCase()
        );

    // Check if the current input is a duplicate across other categories (if enabled)
    const isDuplicateCrossCategory = checkCrossCategoryDuplicates && newReaction.trim() &&
        crossCategoryCheck.some(otherCategory => {
            const otherReactions = formData[otherCategory] || [];
            return otherReactions.some(reaction =>
                reaction.toLowerCase() === newReaction.trim().toLowerCase()
            );
        });

    const isDuplicate = isDuplicateInCategory || isDuplicateCrossCategory;

    const addReaction = () => {
        const trimmedReaction = newReaction.trim();
        if (trimmedReaction && currentReactions.length < maxItems && !isDuplicate) {
            const newReactions = [...currentReactions, trimmedReaction];
            updateFormData(category, newReactions);

            // Initialize intensity for new reaction
            if (showReactionIntensity) {
                const newIntensities = { ...reactionIntensities, [trimmedReaction]: 1 };
                updateFormData(`${category}Intensities`, newIntensities);
            }

            setNewReaction('');
        }
    };

    const removeReaction = (index) => {
        const reactionToRemove = currentReactions[index];
        const newReactions = currentReactions.filter((_, i) => i !== index);
        updateFormData(category, newReactions);

        // Remove intensity for removed reaction
        if (showReactionIntensity && reactionIntensities[reactionToRemove]) {
            const newIntensities = { ...reactionIntensities };
            delete newIntensities[reactionToRemove];
            updateFormData(`${category}Intensities`, newIntensities);
        }

        if (onRemove) {
            onRemove(reactionToRemove);
        }
    };

    const handleReactionIntensityChange = (reaction, intensity) => {
        const newIntensities = { ...reactionIntensities, [reaction]: parseInt(intensity) };
        updateFormData(`${category}Intensities`, newIntensities);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addReaction();
        }
    };

    return (
        <div className='mb-6'>
            <h3 className="text-xl font-bold mb-2">{label}</h3>
            {infoText && <div className="mb-4">{infoText}</div>}
            <p className="text-gray-600 mb-4 italic">{example}</p>

            {currentReactions.length > 0 && (
                <div className="mb-4 space-y-4">
                    {currentReactions.map((reaction, index) => (
                        <div
                            key={`${category}-${reaction}-${index}`}
                            className="p-4 rounded-lg" style={{ backgroundColor: '#e8f4f8', borderColor: '#3b8bbe', borderWidth: '1px' }}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <span className="font-medium" style={{ color: '#3b8bbe' }}>{reaction}</span>
                                <button
                                    type="button"
                                    onClick={() => removeReaction(index)}
                                    className="text-red-500 hover:text-red-700 text-sm font-medium"
                                >
                                    {t('common.remove', 'Remove')}
                                </button>
                            </div>

                            {showReactionIntensity && (
                                <div className="mt-3">
                                    <RangeSlider
                                        id={`${category}-${reaction}-intensity`}
                                        label={intensityLabel}
                                        value={reactionIntensities[reaction] || 1}
                                        onChange={(e) => handleReactionIntensityChange(reaction, e.target.value)}
                                        min={1}
                                        max={10}
                                        step={1}
                                        showMinMaxLabels={true}
                                        minLabel={minLabel || t('common.minIntensity', 'gar nicht')}
                                        maxLabel={maxLabel || t('common.maxIntensity', 'sehr stark')}
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <div className="flex gap-2">
                <input
                    type="text"
                    value={newReaction}
                    onChange={(e) => setNewReaction(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={placeholder}
                    className={`flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent ${isDuplicate ? 'border-orange-300 bg-orange-50' : 'border-gray-300'
                        }`}
                    style={{
                        '--tw-ring-color': '#3b8bbe'
                    }}
                    onFocus={(e) => {
                        if (!isDuplicate) {
                            e.target.style.borderColor = '#3b8bbe';
                            e.target.style.boxShadow = '0 0 0 3px rgba(59, 139, 190, 0.1)';
                        }
                    }}
                    onBlur={(e) => {
                        if (!isDuplicate) {
                            e.target.style.borderColor = '#d1d5db';
                            e.target.style.boxShadow = 'none';
                        }
                    }}
                    maxLength={100}
                    disabled={currentReactions.length >= maxItems}
                />
                <Button
                    type="button"
                    onClick={addReaction}
                    disabled={!newReaction.trim() || currentReactions.length >= maxItems || isDuplicate}
                    variant="primary"
                    className="px-4 py-3"
                >
                    {t('common.add', 'Add')}
                </Button>
            </div>

            {/* Warning messages */}
            {isDuplicateInCategory && (
                <p className="text-sm text-orange-600 mt-2">
                    {t('common.duplicateReaction', 'This reaction already exists')}
                </p>
            )}
            {isDuplicateCrossCategory && !isDuplicateInCategory && (
                <p className="text-sm text-orange-600 mt-2">
                    {t('common.duplicateReactionAcrossCategories', 'This reaction already exists in another category')}
                </p>
            )}
            {currentReactions.length >= maxItems && (
                <p className="text-sm text-orange-600 mt-2">
                    {t('common.maxItemsReached', `Maximum ${maxItems} items allowed`)}
                </p>
            )}
        </div>
    );
};

ReactionCategory.propTypes = {
    category: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    infoText: PropTypes.node, // Intro text (string or JSX)
    example: PropTypes.string.isRequired,
    formData: PropTypes.object.isRequired,
    updateFormData: PropTypes.func.isRequired,
    maxItems: PropTypes.number,
    placeholder: PropTypes.string,
    showReactionIntensity: PropTypes.bool,
    intensityLabel: PropTypes.string, // Custom label for the intensity slider
    minLabel: PropTypes.string, // Custom min label for the intensity slider
    maxLabel: PropTypes.string, // Custom max label for the intensity slider
    checkCrossCategoryDuplicates: PropTypes.bool,
    crossCategoryCheck: PropTypes.arrayOf(PropTypes.string),
    onRemove: PropTypes.func
};

export default ReactionCategory;
