/**
 * Data validation utilities for import/export functionality
 */

// Define the expected structure for validation
const EXPECTED_STRUCTURE = {
    // Application metadata
    version: 'string',
    timestamp: 'string',
    appName: 'string',

    // Form data
    situation: 'string',
    gedankenReactions: 'array',
    gedankenReactionsIntensities: 'object',
    gefuehleReactions: 'array',
    gefuehleReactionsIntensities: 'object',
    koerperReactions: 'array',
    koerperReactionsIntensities: 'object',
    behaviorReactions: 'array',
    behaviorReactionsIntensities: 'object',
    thoughtManagementReactions: 'array',
    thoughtManagementReactionsIntensities: 'object',
    feelingManagementReactions: 'array',
    feelingManagementReactionsIntensities: 'object',
    socialBehaviorReactions: 'array',
    socialBehaviorReactionsIntensities: 'object',
    selectedReactionsForResults: {
        gedanken: 'string',
        gefuehle: 'string',
        koerper: 'string',
        behavioral: 'array'
    },

    // Network connections
    connections: 'array',

    // Current state
    currentStep: 'number'
};

/**
 * Validates the structure of imported data
 * @param {object} data - The imported data object
 * @returns {object} - { isValid: boolean, errors: string[], warnings: string[] }
 */
export function validateImportData(data) {
    const errors = [];
    const warnings = [];

    // Check if data is an object
    if (!data || typeof data !== 'object') {
        return {
            isValid: false,
            errors: ['Invalid file format: Expected JSON object'],
            warnings: []
        };
    }

    // Check app compatibility
    if (data.appName && data.appName !== 'network-theory-questionnaire') {
        warnings.push('File may not be compatible with this application');
    }

    // Check version compatibility (if version exists)
    if (data.version && !isVersionCompatible(data.version)) {
        warnings.push(`File version ${data.version} may not be fully compatible`);
    }

    // Validate required fields
    const requiredFields = [
        'situation',
        'gedankenReactions',
        'gefuehleReactions',
        'koerperReactions',
        'selectedReactionsForResults'
    ];

    for (const field of requiredFields) {
        if (!(field in data)) {
            errors.push(`Missing required field: ${field}`);
        }
    }

    // Validate reaction arrays
    const reactionArrayFields = [
        'gedankenReactions',
        'gefuehleReactions',
        'koerperReactions',
        'behaviorReactions',
        'thoughtManagementReactions',
        'feelingManagementReactions',
        'socialBehaviorReactions'
    ];

    for (const field of reactionArrayFields) {
        if (data[field] && !Array.isArray(data[field])) {
            errors.push(`${field} must be an array`);
        }
    }

    // Validate intensity objects
    const intensityFields = [
        'gedankenReactionsIntensities',
        'gefuehleReactionsIntensities',
        'koerperReactionsIntensities',
        'behaviorReactionsIntensities',
        'thoughtManagementReactionsIntensities',
        'feelingManagementReactionsIntensities',
        'socialBehaviorReactionsIntensities'
    ];

    for (const field of intensityFields) {
        if (data[field] && typeof data[field] !== 'object') {
            errors.push(`${field} must be an object`);
        }
    }

    // Validate selectedReactionsForResults structure
    if (data.selectedReactionsForResults) {
        if (typeof data.selectedReactionsForResults !== 'object') {
            errors.push('selectedReactionsForResults must be an object');
        } else {
            const expectedFields = ['gedanken', 'gefuehle', 'koerper', 'behavioral'];
            for (const field of expectedFields) {
                if (field === 'behavioral') {
                    if (data.selectedReactionsForResults[field] && !Array.isArray(data.selectedReactionsForResults[field])) {
                        errors.push(`selectedReactionsForResults.${field} must be an array`);
                    }
                } else if (data.selectedReactionsForResults[field] && typeof data.selectedReactionsForResults[field] !== 'string') {
                    errors.push(`selectedReactionsForResults.${field} must be a string`);
                }
            }
        }
    }

    // Validate connections array
    if (data.connections && !Array.isArray(data.connections)) {
        errors.push('connections must be an array');
    }

    // Validate currentStep
    if (data.currentStep !== undefined &&
        (typeof data.currentStep !== 'number' ||
            data.currentStep < 0 ||
            data.currentStep > 8)) {
        errors.push('currentStep must be a number between 0 and 8');
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings
    };
}

/**
 * Checks if a version is compatible with current app
 * @param {string} version - Version string to check
 * @returns {boolean} - Whether version is compatible
 */
function isVersionCompatible(version) {
    // For now, accept any version that starts with "1."
    // In the future, implement more sophisticated version checking
    return version && (version.startsWith('1.') || version === '1.0.0');
}

/**
 * Sanitizes and normalizes imported data
 * @param {object} data - The validated data object
 * @returns {object} - Sanitized data ready for import
 */
export function sanitizeImportData(data) {
    // Create a clean data object with defaults
    const sanitized = {
        // Basic form data
        situation: data.situation || '',
        gedankenReactions: Array.isArray(data.gedankenReactions) ? data.gedankenReactions : [],
        gedankenReactionsIntensities: data.gedankenReactionsIntensities || {},
        gefuehleReactions: Array.isArray(data.gefuehleReactions) ? data.gefuehleReactions : [],
        gefuehleReactionsIntensities: data.gefuehleReactionsIntensities || {},
        koerperReactions: Array.isArray(data.koerperReactions) ? data.koerperReactions : [],
        koerperReactionsIntensities: data.koerperReactionsIntensities || {},
        behaviorReactions: Array.isArray(data.behaviorReactions) ? data.behaviorReactions : [],
        behaviorReactionsIntensities: data.behaviorReactionsIntensities || {},
        thoughtManagementReactions: Array.isArray(data.thoughtManagementReactions) ? data.thoughtManagementReactions : [],
        thoughtManagementReactionsIntensities: data.thoughtManagementReactionsIntensities || {},
        feelingManagementReactions: Array.isArray(data.feelingManagementReactions) ? data.feelingManagementReactions : [],
        feelingManagementReactionsIntensities: data.feelingManagementReactionsIntensities || {},
        socialBehaviorReactions: Array.isArray(data.socialBehaviorReactions) ? data.socialBehaviorReactions : [],
        socialBehaviorReactionsIntensities: data.socialBehaviorReactionsIntensities || {},
        selectedReactionsForResults: {
            gedanken: data.selectedReactionsForResults?.gedanken || '',
            gefuehle: data.selectedReactionsForResults?.gefuehle || '',
            koerper: data.selectedReactionsForResults?.koerper || '',
            behavioral: Array.isArray(data.selectedReactionsForResults?.behavioral) ? data.selectedReactionsForResults.behavioral : []
        },

        // Network connections
        connections: Array.isArray(data.connections) ? data.connections : [],

        // Current step (with bounds checking)
        currentStep: Math.max(0, Math.min(8, data.currentStep || 0))
    };

    return sanitized;
}

/**
 * Creates export data with metadata
 * @param {object} formData - Current form data
 * @param {array} connections - Current connections
 * @param {number} currentStep - Current step
 * @returns {object} - Complete export data object
 */
export function createExportData(formData, connections, currentStep) {
    return {
        // Metadata
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        appName: 'network-theory-questionnaire',

        // Form data
        situation: formData.situation,
        gedankenReactions: formData.gedankenReactions || [],
        gedankenReactionsIntensities: formData.gedankenReactionsIntensities || {},
        gefuehleReactions: formData.gefuehleReactions || [],
        gefuehleReactionsIntensities: formData.gefuehleReactionsIntensities || {},
        koerperReactions: formData.koerperReactions || [],
        koerperReactionsIntensities: formData.koerperReactionsIntensities || {},
        behaviorReactions: formData.behaviorReactions || [],
        behaviorReactionsIntensities: formData.behaviorReactionsIntensities || {},
        thoughtManagementReactions: formData.thoughtManagementReactions || [],
        thoughtManagementReactionsIntensities: formData.thoughtManagementReactionsIntensities || {},
        feelingManagementReactions: formData.feelingManagementReactions || [],
        feelingManagementReactionsIntensities: formData.feelingManagementReactionsIntensities || {},
        socialBehaviorReactions: formData.socialBehaviorReactions || [],
        socialBehaviorReactionsIntensities: formData.socialBehaviorReactionsIntensities || {},
        selectedReactionsForResults: formData.selectedReactionsForResults || {
            gedanken: '',
            gefuehle: '',
            koerper: '',
            behavioral: []
        },

        // Network connections
        connections: connections || [],

        // Current state
        currentStep: currentStep || 0
    };
}
