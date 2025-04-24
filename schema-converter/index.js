import path from 'path'
import { createValidator } from './lib/schema-validator.js'
import { createAcfConverter } from './lib/acf-converter.js'
import { createDrupalConverter } from './lib/drupal-converter.js'
import { readJsonFile, writeJsonFile, writeYamlFile, findFiles, ensureDirectoryExists } from './lib/utils.js'
import * as schemas from './schemas/index.js'

/**
 * Default schema path
 */
const DEFAULT_SCHEMA_PATH = path.resolve('./schema-converter/', 'schemas/config-schema.json')

/**
 * Default converter options
 */
const DEFAULT_OPTIONS = {
    schemaPath: DEFAULT_SCHEMA_PATH,
    outputFormat: 'both', // 'acf', 'drupal', or 'both'
    acfOptions: {
        prefix: 'component_'
    },
    drupalOptions: {
        prefix: 'component_'
    },
    overwrite: true
}

/**
 * Convert a single config file or object to ACF and Drupal formats
 * @param {string|object} config - Path to config file or config object
 * @param {object} options - Conversion options
 * @returns {Promise<object>} - Object containing ACF and Drupal configurations
 */
export async function convertConfig(config, options = {}) {
    // Merge options with defaults
    const mergedOptions = { ...DEFAULT_OPTIONS, ...options }

    // Load the schema
    const validator = createValidator(mergedOptions.schemaPath)

    // Load the config if it's a file path
    let configData
    if (typeof config === 'string') {
        configData = await readJsonFile(config)
    } else if (typeof config === 'object') {
        configData = config
    } else {
        throw new Error('Config must be a file path or an object')
    }

    // Validate the config
    await validator.validateConfig(configData)

    // Initialize converters
    const acfConverter = createAcfConverter(mergedOptions.acfOptions)
    const drupalConverter = createDrupalConverter(mergedOptions.drupalOptions)

    // Convert to ACF and Drupal formats
    const result = {}

    if (mergedOptions.outputFormat === 'acf' || mergedOptions.outputFormat === 'both') {
        result.acf = acfConverter.convertConfig(configData)
    }

    if (mergedOptions.outputFormat === 'drupal' || mergedOptions.outputFormat === 'both') {
        result.drupal = drupalConverter.convertConfig(configData)
        result.drupalYaml = drupalConverter.toYaml(result.drupal)
    }

    return result
}

/**
 * Convert multiple config files using glob patterns
 * @param {string|string[]} patterns - Glob pattern(s) to match config files
 * @param {string} outputDir - Directory to write output files
 * @param {object} options - Additional options
 * @returns {Promise<object[]>} - Results of the conversion
 */
export async function convertConfigFiles(patterns, outputDir, options = {}) {
    // Merge options with defaults
    const mergedOptions = { ...DEFAULT_OPTIONS, ...options }

    // Find matching files
    const files = await findFiles(patterns)

    if (files.length === 0) {
        throw new Error(`No files found matching pattern: ${patterns}`)
    }

    // Ensure output directory exists
    await ensureDirectoryExists(outputDir)

    // Convert each file
    const results = []

    for (const file of files) {
        try {
            // Convert the config
            const result = await convertConfig(file, mergedOptions)

            // Get the component name from the config
            const config = await readJsonFile(file)
            const componentName = config.name

            // Write ACF output
            if (result.acf) {
                const acfOutputPath = path.join(outputDir, `acf-${componentName}.json`)
                await writeJsonFile(acfOutputPath, result.acf)
            }

            // Write Drupal output
            if (result.drupalYaml) {
                const drupalOutputDir = path.join(outputDir, `drupal-${componentName}`)
                await ensureDirectoryExists(drupalOutputDir)

                for (const [filename, content] of Object.entries(result.drupalYaml)) {
                    const yamlOutputPath = path.join(drupalOutputDir, filename)
                    await writeYamlFile(yamlOutputPath, content)
                }
            }

            results.push({
                file,
                componentName,
                success: true
            })
        } catch (error) {
            results.push({
                file,
                success: false,
                error: error.message
            })
        }
    }

    return results
}

/**
 * Validate a config against the schema
 * @param {object|string} config - Config object or path to config file
 * @param {string} schemaPath - Path to schema file
 * @returns {Promise<boolean>} - True if valid, throws error if invalid
 */
export async function validateConfig(config, schemaPath = DEFAULT_SCHEMA_PATH) {
    const validator = createValidator(schemaPath)

    // Load the config if it's a file path
    let configData
    if (typeof config === 'string') {
        configData = await readJsonFile(config)
    } else if (typeof config === 'object') {
        configData = config
    } else {
        throw new Error('Config must be a file path or an object')
    }

    return await validator.validateConfig(configData)
}

export default {
    convertConfig,
    convertConfigFiles,
    validateConfig,
    schemas
}
