import Ajv from 'ajv'
import fs from 'fs/promises'

/**
 * Schema validator for component configurations
 */
export class SchemaValidator {
    /**
     * Create a new schema validator
     * @param {Object|string} schema - Schema object or path to schema file
     */
    constructor(schema) {
        this.ajv = new Ajv({ allErrors: true })
        this.schema = null
        this.validate = null
        this.initialized = this.init(schema)
    }

    /**
     * Initialize the validator with the schema
     * @param {Object|string} schema - Schema object or path to schema file
     * @returns {Promise<void>}
     */
    async init(schema) {
        if (typeof schema === 'string') {
            try {
                const schemaContent = await fs.readFile(schema, 'utf8')
                this.schema = JSON.parse(schemaContent)
            } catch (error) {
                throw new Error(`Failed to load schema file: ${error.message}`)
            }
        } else if (typeof schema === 'object') {
            this.schema = schema
        } else {
            throw new Error('Schema must be an object or a path to a schema file')
        }

        this.validate = this.ajv.compile(this.schema)
    }

    /**
     * Validate a configuration against the schema
     * @param {Object} config - Configuration to validate
     * @returns {Promise<boolean>} - True if valid, throws error if invalid
     */
    async validateConfig(config) {
        await this.initialized

        const valid = this.validate(config)

        if (!valid) {
            const errors = this.validate.errors
                .map((err) => {
                    return `${err.instancePath} ${err.message}`
                })
                .join('\n')

            throw new Error(`Configuration validation failed:\n${errors}`)
        }

        return true
    }
}

/**
 * Create a new schema validator
 * @param {Object|string} schema - Schema object or path to schema file
 * @returns {SchemaValidator} - Schema validator instance
 */
export function createValidator(schema) {
    return new SchemaValidator(schema)
}

export default {
    SchemaValidator,
    createValidator
}
