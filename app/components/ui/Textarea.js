'use client';

export default function Textarea({
    id,
    label,
    value,
    onChange,
    required = true,
    rows = 4,
    placeholder,
    helpText,
    className = "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none"
}) {
    return (
        <div className="mb-6">
            <label htmlFor={id} className="block text-m font-bold text-gray-700 mb-1">
                {label}
            </label>
            {helpText && (
                <p className="text-sm text-gray-500 italic mb-2">{helpText}</p>
            )}
            <textarea
                id={id}
                className={className}
                style={{
                    '--tw-ring-color': '#3b8bbe'
                }}
                value={value}
                onChange={onChange}
                required={required}
                rows={rows}
                placeholder={placeholder}
                onFocus={(e) => {
                    e.target.style.borderColor = '#3b8bbe';
                    e.target.style.boxShadow = '0 0 0 3px rgba(59, 139, 190, 0.1)';
                }}
                onBlur={(e) => {
                    e.target.style.borderColor = '#d1d5db';
                    e.target.style.boxShadow = 'none';
                }}
            />
        </div>
    );
}