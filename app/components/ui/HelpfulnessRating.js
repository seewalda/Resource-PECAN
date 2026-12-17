'use client';

import PropTypes from 'prop-types';
import { useTranslation } from '../../i18n/i18n-client';
import { HELPFULNESS_TYPES } from '../../utils/networkAnalysis';

/**
 * Reaktionsseite, Schritt 2: Für jede aktuelle Reaktion wählen, ob sie
 * kurzfristig, langfristig, beides oder weder noch hilft.
 */
const HelpfulnessRating = ({ reactions, values, onChange, emptyText }) => {
    const { t } = useTranslation();

    if (reactions.length === 0) {
        return <p className="text-gray-500 italic">{emptyText}</p>;
    }

    return (
        <div className="space-y-4">
            {reactions.map((reaction, index) => (
                <fieldset
                    key={`helpfulness-${reaction}-${index}`}
                    className="p-4 rounded-lg"
                    style={{ backgroundColor: '#e8f4f8', borderColor: '#3b8bbe', borderWidth: '1px' }}
                >
                    <legend className="sr-only">{reaction}</legend>
                    <p className="font-medium mb-3" style={{ color: '#3b8bbe' }} aria-hidden="true">
                        {reaction}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {HELPFULNESS_TYPES.map((type) => {
                            const checked = values[reaction] === type;
                            return (
                                <label
                                    key={type}
                                    className={`flex items-center gap-2 p-2 rounded-md bg-white border cursor-pointer ${checked ? 'border-[#3b8bbe] ring-1 ring-[#3b8bbe]' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    <input
                                        type="radio"
                                        name={`helpfulness-${index}`}
                                        value={type}
                                        checked={checked}
                                        onChange={() => onChange(reaction, type)}
                                        className="accent-[#3b8bbe]"
                                    />
                                    <span className="text-sm text-gray-800">{t(`step5.helpfulness.${type}`)}</span>
                                </label>
                            );
                        })}
                    </div>
                </fieldset>
            ))}
        </div>
    );
};

HelpfulnessRating.propTypes = {
    reactions: PropTypes.arrayOf(PropTypes.string).isRequired,
    values: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired,
    emptyText: PropTypes.string.isRequired,
};

export default HelpfulnessRating;
