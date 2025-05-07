import yaml from 'js-yaml'

/**
 * Convert generic schema configurations to Drupal paragraph format
 */
export class DrupalConverter {
    /**
     * Create a new Drupal converter
     * @param {Object} options - Converter options
     */
    constructor(options = {}) {
        this.options = {
            prefix: 'component_',
            ...options
        }
    }

    /**
     * Convert a field type to Drupal field type
     * @param {string} type - Generic field type
     * @returns {Object} - Drupal field type and widget
     */
    mapFieldType(type) {
        const typeMap = {
            text: { type: 'string', widget: 'string_textfield' },
            textarea: {
                type: 'text_long',
                widget: 'text_textarea',
                viewDependencies: ['text'],
                formDependencies: ['text']
            },
            url: { type: 'link', widget: 'link_default' },
            boolean: { type: 'boolean', widget: 'boolean_checkbox' },
            image: {
                type: 'entity_reference',
                widget: 'media_library_widget',
                viewDependencies: ['media'],
                formDependencies: ['focal_point', 'media_library']
            },
            group: { type: 'entity_reference_revisions', widget: 'paragraphs' },
            repeater: { type: 'entity_reference_revisions', widget: 'paragraphs' }
        }

        return typeMap[type] || { type: 'string', widget: 'string_textfield' }
    }

    /**
     * Generate a machine name for a Drupal field
     * @param {string} componentName - Component name
     * @param {string} fieldName - Field name
     * @returns {string} - Drupal field machine name
     */
    generateFieldName(componentName, fieldName) {
        const prefix = this.options.prefix
        const name = `${prefix}${componentName}_${fieldName}`
        return name
            .replace(/[^a-z0-9_]/gi, '_')
            .toLowerCase()
            .substring(0, 32)
    }

    /**
     * Convert a field to Drupal field storage configuration
     * @param {Object} field - Field configuration
     * @param {string} componentName - Component name
     * @returns {Object} - Drupal field storage configuration
     */
    convertFieldStorage(field, componentName) {
        const fieldName = this.generateFieldName(componentName, field.name)
        const fieldType = this.mapFieldType(field.type)

        const storage = {
            langcode: 'en',
            status: true,
            dependencies: {
                module: ['paragraphs']
            },
            id: `paragraph.${fieldName}`,
            field_name: fieldName,
            entity_type: 'paragraph',
            type: fieldType.type,
            settings: {},
            module: 'core',
            locked: false,
            cardinality: 1
        }

        // Add specific settings based on field type
        if (field.type === 'image') {
            storage.settings = {
                target_type: 'media'
            }
            storage.module = 'core'
            storage.dependencies.module.push('media')
        } else if (field.type === 'group' || field.type === 'repeater') {
            storage.settings = {
                target_type: 'paragraph'
            }
            storage.module = 'entity_reference_revisions'

            if (field.type === 'repeater') {
                storage.cardinality = -1 // Unlimited
            }
        }

        return storage
    }

    /**
     * Convert a field to Drupal field instance configuration
     * @param {Object} field - Field configuration
     * @param {string} componentName - Component name
     * @param {string} bundleName - Paragraph bundle name
     * @returns {Object} - Drupal field instance configuration
     */
    convertFieldInstance(field, componentName, bundleName) {
        const fieldName = this.generateFieldName(componentName, field.name)
        const fieldType = this.mapFieldType(field.type)

        const instance = {
            langcode: 'en',
            status: true,
            dependencies: {
                config: [`field.storage.paragraph.${fieldName}`, `paragraphs.paragraphs_type.${bundleName}`]
            },
            id: `paragraph.${bundleName}.${fieldName}`,
            field_name: fieldName,
            entity_type: 'paragraph',
            bundle: bundleName,
            label: field.label,
            description: field.description || '',
            required: field.required === true,
            translatable: true,
            default_value: [],
            default_value_callback: '',
            settings: {},
            field_type: fieldType.type
        }

        if (field.type === 'image') {
            instance.dependencies.config.push('media.type.image')
            instance.settings = {
                handler: 'default:media',
                handler_settings: {
                    target_bundles: {
                        image: 'image'
                    }
                }
            }
        }

        // Add default value if provided
        if (field.default !== undefined) {
            if (field.type === 'boolean') {
                instance.default_value = [{ value: field.default }]
            } else if (field.type === 'text' || field.type === 'textarea') {
                instance.default_value = [{ value: field.default }]
            } else if (field.type === 'url') {
                instance.default_value = [{ uri: field.default, title: '', options: [] }]
            }
        }

        return instance
    }

    /**
     * Convert a field to Drupal form display configuration
     * @param {Object} field - Field configuration
     * @param {string} componentName - Component name
     * @param {string} bundleName - Paragraph bundle name
     * @param {number} weight - Field weight (order)
     * @returns {Object} - Drupal form display configuration
     */
    convertFormDisplay(field, componentName, bundleName, weight) {
        const fieldName = this.generateFieldName(componentName, field.name)
        const fieldType = this.mapFieldType(field.type)

        const formDisplay = {
            field_name: fieldName,
            widget: {
                type: fieldType.widget,
                weight: weight,
                settings: {},
                third_party_settings: {}
            }
        }

        // Add specific widget settings based on field type
        if (field.type === 'group') {
            formDisplay.widget.settings = {
                edit_mode: 'open',
                add_mode: 'dropdown',
                form_display_mode: 'default'
            }
        } else if (field.type === 'repeater') {
            formDisplay.widget.settings = {
                edit_mode: 'open',
                add_mode: 'dropdown',
                form_display_mode: 'default',
                allow_add: true,
                allow_remove: true
            }
        }

        return formDisplay
    }

    /**
     * Convert a field to Drupal view display configuration
     * @param {Object} field - Field configuration
     * @param {string} componentName - Component name
     * @param {string} bundleName - Paragraph bundle name
     * @param {number} weight - Field weight (order)
     * @returns {Object} - Drupal view display configuration
     */
    convertViewDisplay(field, componentName, bundleName, weight) {
        const fieldName = this.generateFieldName(componentName, field.name)

        let formatter = 'string'
        if (field.type === 'textarea') {
            formatter = 'text_default'
        } else if (field.type === 'url') {
            formatter = 'link'
        } else if (field.type === 'boolean') {
            formatter = 'boolean'
        } else if (field.type === 'image') {
            formatter = 'entity_reference_entity_view'
        } else if (field.type === 'group' || field.type === 'repeater') {
            formatter = 'entity_reference_revisions_entity_view'
        }

        const viewDisplay = {
            field_name: fieldName,
            label: 'above',
            type: formatter,
            weight: weight,
            settings: {},
            third_party_settings: {}
        }

        return viewDisplay
    }

    /**
     * Convert a component configuration to Drupal paragraph bundle
     * @param {Object} config - Component configuration
     * @returns {Object} - Drupal paragraph configurations
     */
    convertConfig(config) {
        if (!config.name || !config.label || !Array.isArray(config.fields)) {
            throw new Error('Invalid component configuration')
        }

        const bundleName = `${this.options.prefix}${config.name}`.replace(/[^a-z0-9_]/gi, '_').toLowerCase()

        // Create paragraph type
        const paragraphType = {
            langcode: 'en',
            status: true,
            dependencies: {},
            id: bundleName,
            label: config.label,
            icon_uuid: null,
            icon_default: null,
            description: config.description || '',
            behavior_plugins: []
        }

        // Create field storage, field instance, form display, and view display configurations
        const fieldStorages = []
        const fieldInstances = []
        const displayDependencies = [`paragraphs.paragraphs_type.${bundleName}`]
        let formDisplayModules = []
        let viewDisplayModules = []
        const formDisplayFields = {}
        const viewDisplayFields = {}

        config.fields.forEach((field, index) => {
            const fieldType = this.mapFieldType(field.type)

            fieldStorages.push(this.convertFieldStorage(field, config.name))

            fieldInstances.push(this.convertFieldInstance(field, config.name, bundleName))

            formDisplayFields[this.generateFieldName(config.name, field.name)] = this.convertFormDisplay(
                field,
                config.name,
                bundleName,
                index
            )

            viewDisplayFields[this.generateFieldName(config.name, field.name)] = this.convertViewDisplay(
                field,
                config.name,
                bundleName,
                index
            )

            displayDependencies.push(
                `field.field.paragraph.${bundleName}.${this.generateFieldName(config.name, field.name)}`
            )

            if (fieldType?.viewDependencies) {
                viewDisplayModules = [...viewDisplayModules, ...fieldType.viewDependencies]
            }

            if (fieldType?.formDependencies) {
                formDisplayModules = [...formDisplayModules, ...fieldType.formDependencies]
            }
        })

        // Create form display
        const formDisplay = {
            langcode: 'en',
            status: true,
            dependencies: {
                config: displayDependencies,
                module: formDisplayModules
            },
            id: `paragraph.${bundleName}.default`,
            targetEntityType: 'paragraph',
            bundle: bundleName,
            mode: 'default',
            content: formDisplayFields,
            hidden: {}
        }

        // Create view display
        const viewDisplay = {
            langcode: 'en',
            status: true,
            dependencies: {
                config: displayDependencies,
                modules: viewDisplayModules
            },
            id: `paragraph.${bundleName}.default`,
            targetEntityType: 'paragraph',
            bundle: bundleName,
            mode: 'default',
            content: viewDisplayFields,
            hidden: {}
        }

        return {
            paragraphType,
            fieldStorages,
            fieldInstances,
            formDisplay,
            viewDisplay
        }
    }

    /**
     * Convert Drupal configurations to YAML
     * @param {Object} drupalConfig - Drupal configurations
     * @returns {Object} - YAML configurations
     */
    toYaml(drupalConfig) {
        const yamlConfigs = {}

        // Paragraph type
        yamlConfigs[`paragraphs.paragraphs_type.${drupalConfig.paragraphType.id}.yml`] = yaml.dump(
            drupalConfig.paragraphType
        )

        // Field storages
        drupalConfig.fieldStorages.forEach((storage) => {
            yamlConfigs[`field.storage.paragraph.${storage.field_name}.yml`] = yaml.dump(storage)
        })

        // Field instances
        drupalConfig.fieldInstances.forEach((instance) => {
            yamlConfigs[`field.field.${instance.id}.yml`] = yaml.dump(instance)
        })

        // Form display
        yamlConfigs[`core.entity_form_display.${drupalConfig.formDisplay.id}.yml`] = yaml.dump(drupalConfig.formDisplay)

        // View display
        yamlConfigs[`core.entity_view_display.${drupalConfig.viewDisplay.id}.yml`] = yaml.dump(drupalConfig.viewDisplay)

        return yamlConfigs
    }
}

/**
 * Create a new Drupal converter
 * @param {Object} options - Converter options
 * @returns {DrupalConverter} - Drupal converter instance
 */
export function createDrupalConverter(options = {}) {
    return new DrupalConverter(options)
}

export default {
    DrupalConverter,
    createDrupalConverter
}
