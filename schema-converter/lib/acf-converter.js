/**
 * Convert generic schema configurations to WordPress ACF format
 */
export class AcfConverter {
    /**
     * Create a new ACF converter
     * @param {Object} options - Converter options
     */
    constructor(options = {}) {
        this.options = {
            prefix: 'component_',
            ...options
        }
    }

    /**
     * Generate a unique ACF field key
     * @param {string} componentName - Component name
     * @param {string} fieldName - Field name
     * @param {string} parentKey - Parent field key (for nested fields)
     * @returns {string} - ACF field key
     */
    generateFieldKey(componentName, fieldName, parentKey = '') {
        const prefix = this.options.prefix
        const base = parentKey ? `${parentKey}_${fieldName}` : `${prefix}${componentName}_${fieldName}`
        return `field_${base.replace(/[^a-z0-9_]/gi, '')}`
    }

    /**
     * Convert a field type to ACF field type
     * @param {string} type - Generic field type
     * @returns {string} - ACF field type
     */
    mapFieldType(type) {
        const typeMap = {
            text: 'text',
            textarea: 'textarea',
            url: 'url',
            boolean: 'true_false',
            image: 'image',
            group: 'group',
            repeater: 'repeater'
        }

        return typeMap[type] || 'text'
    }

    /**
     * Convert a field to ACF format
     * @param {Object} field - Field configuration
     * @param {string} componentName - Component name
     * @param {string} parentKey - Parent field key (for nested fields)
     * @returns {Object} - ACF field configuration
     */
    convertField(field, componentName, parentKey = '') {
        const fieldKey = this.generateFieldKey(componentName, field.name, parentKey)
        const acfField = {
            key: fieldKey,
            label: field.label,
            name: field.name,
            type: this.mapFieldType(field.type),
            instructions: field.description || '',
            required: field.required === true ? 1 : 0,
            conditional_logic: 0
        }

        // Add default value if provided
        if (field.default !== undefined) {
            acfField.default_value = field.default
        }

        // Handle sub fields for group and repeater types
        if (field.type === 'group' || field.type === 'repeater') {
            acfField.sub_fields = []

            if (Array.isArray(field.sub_fields)) {
                field.sub_fields.forEach((subField) => {
                    acfField.sub_fields.push(this.convertField(subField, componentName, fieldKey))
                })
            }

            if (field.type === 'repeater') {
                acfField.min = 0
                acfField.max = 0
                acfField.layout = 'block'
                acfField.button_label = 'Add Item'
            }
        }

        return acfField
    }

    /**
     * Convert a component configuration to ACF field group
     * @param {Object} config - Component configuration
     * @returns {Object} - ACF field group configuration
     */
    convertConfig(config) {
        if (!config.name || !config.label || !Array.isArray(config.fields)) {
            throw new Error('Invalid component configuration')
        }

        const fieldGroup = {
            key: `group_${this.options.prefix}${config.name}`,
            title: config.label,
            fields: [],
            location: [
                [
                    {
                        param: 'post_type',
                        operator: '==',
                        value: 'page'
                    }
                ]
            ],
            menu_order: 0,
            position: 'normal',
            style: 'default',
            label_placement: 'top',
            instruction_placement: 'label',
            hide_on_screen: '',
            active: true,
            description: config.description || ''
        }

        // Convert each field
        config.fields.forEach((field) => {
            fieldGroup.fields.push(this.convertField(field, config.name))
        })

        return fieldGroup
    }
}

/**
 * Create a new ACF converter
 * @param {Object} options - Converter options
 * @returns {AcfConverter} - ACF converter instance
 */
export function createAcfConverter(options = {}) {
    return new AcfConverter(options)
}

export default {
    AcfConverter,
    createAcfConverter
}
