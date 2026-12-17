'use client';
export default function Button({
    children,
    variant = 'primary',
    type = 'button',
    onClick,
    disabled = false,
    active = false,
    className = '',
    style = {},
    size = 'md',
    ...props
}) {
    const getBaseClasses = () => {
        const baseClasses = 'font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors';

        const sizeClasses = {
            sm: 'px-2 py-1 text-xs',
            md: 'px-4 py-2 text-sm',
            lg: 'px-6 py-3 text-base'
        };

        return `${baseClasses} ${sizeClasses[size]}`;
    };

    const getVariantClasses = () => {
        switch (variant) {
            case 'primary':
                return 'text-white focus:ring-opacity-50 focus:ring-4';
            case 'secondary':
                return 'border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:ring-opacity-50 focus:ring-4';
            case 'ghost':
                return 'text-gray-700 hover:bg-gray-100 focus:ring-opacity-50 focus:ring-4';
            case 'outline':
                return 'border text-white bg-white focus:ring-opacity-50 focus:ring-4';

            case 'language':
                return active
                    ? 'text-white focus:ring-opacity-50 focus:ring-4'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:ring-gray-500';

            case 'small':
                return 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:ring-gray-500';

            default:
                return 'text-white focus:ring-opacity-50 focus:ring-4';
        }
    };

    const getDisabledClasses = () => {
        if (disabled) {
            return 'opacity-50 cursor-not-allowed';
        }
        return 'cursor-pointer';
    };

    const handleClick = (e) => {
        if (disabled) {
            e.preventDefault();
            return;
        }
        if (onClick) {
            onClick(e);
        }
    };

    const getCustomStyle = () => {
        const baseColor = '#3b8bbe';
        const focusColor = '#3b8bbe';

        switch (variant) {
            case 'primary':
                return {
                    backgroundColor: baseColor,
                    borderColor: baseColor,
                    '--tw-ring-color': focusColor,
                    ...style
                };
            case 'language':
                if (active) {
                    return {
                        backgroundColor: baseColor,
                        borderColor: baseColor,
                        '--tw-ring-color': focusColor,
                        ...style
                    };
                }
                break;
            case 'outline':
                return {
                    borderColor: baseColor,
                    color: baseColor,
                    '--tw-ring-color': focusColor,
                    ...style
                };
            default:
                return style;
        }
        return style;
    };

    const allClasses = `${getBaseClasses()} ${getVariantClasses()} ${getDisabledClasses()} ${className}`.trim();

    return (
        <button
            type={type}
            className={allClasses}
            style={getCustomStyle()}
            onClick={handleClick}
            disabled={disabled}
            onMouseEnter={(e) => {
                if (!disabled && (variant === 'primary' || (variant === 'language' && active))) {
                    e.target.style.backgroundColor = '#2e6b95';
                }
            }}
            onMouseLeave={(e) => {
                if (!disabled && (variant === 'primary' || (variant === 'language' && active))) {
                    e.target.style.backgroundColor = '#3b8bbe';
                }
            }}
            {...props}
        >
            {children}
        </button>
    );
}