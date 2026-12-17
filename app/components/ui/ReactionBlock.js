'use client';

import PropTypes from 'prop-types';

const ReactionBlock = ({
    title,
    reactions = [],
    intensities = {},
    className = "",
    titleSize = "sm" // "sm" for main titles, "xs" for subtitles
}) => {
    if (reactions.length === 0) {
        return null;
    }

    const titleClasses = titleSize === "xs"
        ? "font-medium text-xs text-gray-600 mb-2"
        : "font-bold text-sm text-gray-500";

    return (
        <div className={`mt-3 first:mt-0 ${className}`}>
            <p className={titleClasses}>
                {title}
            </p>
            <div className="space-y-1">
                {reactions.map((reaction, index) => (
                    <div key={`${reaction}-${index}`} className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">
                            {reaction}
                        </span>
                        {intensities[reaction] && (
                            <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: '#e8f4f8', color: '#3b8bbe' }}>
                                {intensities[reaction]}/10
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

ReactionBlock.propTypes = {
    title: PropTypes.string.isRequired,
    reactions: PropTypes.array,
    intensities: PropTypes.object,
    showBullets: PropTypes.bool,
    className: PropTypes.string,
    titleSize: PropTypes.oneOf(['sm', 'xs'])
};

export default ReactionBlock;
