'use client';

import React from 'react';
import PropTypes from 'prop-types';

/**
 * Reusable ReactionSelector component for different types of selection interfaces
 * 
 * @param {Object} props
 * @param {string} props.title - The title/header for the selector
 * @param {string} props.description - Description text below the title
 * @param {Array} props.items - Array of items to display
 * @param {string} props.selectionType - 'radio', 'checkbox', or 'display' (read-only)
 * @param {string} props.colorScheme - 'blue', 'green', 'purple', 'orange', etc.
 * @param {Array|string} props.selectedValues - Currently selected value(s)
 * @param {Function} props.onSelectionChange - Callback when selection changes
 * @param {number} props.maxSelections - Maximum selections allowed (for checkbox type)
 * @param {string} props.inputName - Name for radio button groups
 * @param {boolean} props.showIntensity - Whether to show intensity badges
 * @param {boolean} props.showCategory - Whether to show category labels
 */
const ReactionSelector = ({
    title,
    description,
    items = [],
    selectionType = 'radio',
    colorScheme = 'blue',
    selectedValues = [],
    onSelectionChange,
    maxSelections = 3,
    inputName,
    showIntensity = true,
    showCategory = false
}) => {
    // Color scheme mappings
    const colorSchemes = {
        blue: {
            container: 'bg-sky-50 border-sky-200',
            title: 'text-sky-800',
            description: 'text-sky-700',
            item: 'border-sky-200 hover:bg-sky-25',
            itemSelected: 'ring-2 ring-sky-300',
            badge: 'bg-sky-100 text-sky-600',
            input: 'text-sky-600'
        },
        'light-blue': {
            container: 'bg-sky-50 border-sky-200',
            title: 'text-sky-800',
            description: 'text-sky-700',
            item: 'border-sky-200 hover:bg-sky-25',
            itemSelected: 'ring-2 ring-sky-300',
            badge: 'bg-sky-100 text-sky-600',
            input: 'text-sky-600'
        },
        green: {
            container: 'bg-green-50 border-green-200',
            title: 'text-green-800',
            description: 'text-green-700',
            item: 'border-green-200 hover:bg-green-25',
            itemSelected: 'ring-2 ring-green-300',
            badge: 'bg-green-100 text-green-600',
            input: 'text-green-600'
        },
        purple: {
            container: 'bg-purple-50 border-purple-200',
            title: 'text-purple-800',
            description: 'text-purple-700',
            item: 'border-purple-200 hover:bg-purple-25',
            itemSelected: 'ring-2 ring-purple-300',
            badge: 'bg-purple-100 text-purple-600',
            input: 'text-purple-600'
        },
        orange: {
            container: 'bg-orange-50 border-orange-200',
            title: 'text-orange-800',
            description: 'text-orange-700',
            item: 'border-orange-200 hover:bg-orange-25',
            itemSelected: 'ring-2 ring-orange-300',
            badge: 'bg-orange-100 text-orange-600',
            input: 'text-orange-600'
        },
        gray: {
            container: 'bg-gray-50 border-gray-200',
            title: 'text-gray-800',
            description: 'text-gray-700',
            item: 'border-gray-200 hover:bg-gray-25',
            itemSelected: 'ring-2 ring-gray-300',
            badge: 'bg-gray-100 text-gray-600',
            input: 'text-gray-600'
        }
    };

    const colors = colorSchemes[colorScheme] || colorSchemes.blue;

    // Handle selection change
    const handleItemSelection = (item) => {
        if (!onSelectionChange) return;

        if (selectionType === 'radio') {
            onSelectionChange(item.value || item.reaction);
        } else if (selectionType === 'checkbox') {
            const currentSelections = Array.isArray(selectedValues) ? selectedValues : [];
            const itemValue = item.value || item.reaction;

            if (currentSelections.includes(itemValue)) {
                // Remove from selection
                onSelectionChange(currentSelections.filter(val => val !== itemValue));
            } else if (currentSelections.length < maxSelections) {
                // Add to selection
                onSelectionChange([...currentSelections, itemValue]);
            }
        }
    };

    // Check if an item is selected
    const isItemSelected = (item) => {
        const itemValue = item.value || item.reaction;
        if (selectionType === 'radio') {
            return selectedValues === itemValue;
        } else if (selectionType === 'checkbox') {
            return Array.isArray(selectedValues) && selectedValues.includes(itemValue);
        }
        return false;
    };

    // Check if selection is at max limit
    const isAtMaxLimit = () => {
        return selectionType === 'checkbox' &&
            Array.isArray(selectedValues) &&
            selectedValues.length >= maxSelections;
    };

    // Render individual item
    const renderItem = (item, index) => {
        const isSelected = isItemSelected(item);
        const isDisabled = selectionType === 'checkbox' && !isSelected && isAtMaxLimit();
        const itemValue = item.value || item.reaction;

        let itemClasses = `flex items-center p-3 bg-white rounded-lg border cursor-pointer ${colors.item}`;

        if (isSelected) {
            itemClasses += ` ${colors.itemSelected}`;
        } else if (isDisabled) {
            itemClasses += ' opacity-50 cursor-not-allowed';
        }

        if (selectionType === 'display') {
            itemClasses = `flex items-center p-3 bg-white rounded-lg border ${colors.item}`;
        }

        const ariaLabel = `${selectionType === 'display' ? 'View' : 'Select'} ${itemValue}` +
            (item.intensity ? ` with intensity ${item.intensity}` : '');

        return (
            <label
                key={`${inputName}-${index}`}
                className={itemClasses}
                aria-label={ariaLabel}
            >
                {selectionType !== 'display' && (
                    <input
                        type={selectionType}
                        name={inputName}
                        value={itemValue}
                        checked={isSelected}
                        onChange={() => handleItemSelection(item)}
                        disabled={isDisabled}
                        className={`mr-3 ${colors.input}`}
                    />
                )}

                <div className="flex-1 flex justify-between items-center">
                    <div>
                        <span className="text-gray-800 font-medium">{itemValue}</span>
                        {showCategory && item.category && (
                            <span className="text-xs text-gray-500 ml-2">({item.category})</span>
                        )}
                    </div>

                    {showIntensity && item.intensity && item.intensity > 0 && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ml-2 ${colors.badge}`}>
                            {item.intensity}/10
                        </span>
                    )}
                </div>
            </label>
        );
    };

    if (items.length === 0) return null;

    return (
        <div className={`mb-6 p-4 rounded-lg border ${colors.container}`}>
            <h3 className={`text-lg font-semibold mb-3 ${colors.title}`}>
                {title}
            </h3>

            {description && (
                <p className={`text-sm mb-4 ${colors.description}`}>
                    {description}
                    {selectionType === 'checkbox' && Array.isArray(selectedValues) && (
                        <span> ({selectedValues.length}/{maxSelections})</span>
                    )}
                </p>
            )}

            <div className="space-y-2">
                {items.map((item, index) => renderItem(item, index))}
            </div>
        </div>
    );
};

ReactionSelector.propTypes = {
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    items: PropTypes.arrayOf(PropTypes.shape({
        reaction: PropTypes.string,
        value: PropTypes.string,
        intensity: PropTypes.number,
        category: PropTypes.string
    })).isRequired,
    selectionType: PropTypes.oneOf(['radio', 'checkbox', 'display']),
    colorScheme: PropTypes.oneOf(['blue', 'light-blue', 'green', 'purple', 'orange', 'gray']),
    selectedValues: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.arrayOf(PropTypes.string)
    ]),
    onSelectionChange: PropTypes.func,
    maxSelections: PropTypes.number,
    inputName: PropTypes.string,
    showIntensity: PropTypes.bool,
    showCategory: PropTypes.bool
};

export default ReactionSelector;
