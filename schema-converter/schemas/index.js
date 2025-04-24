import path from 'path'
import { fileURLToPath } from 'url'
import { readJsonFile } from '../lib/utils.js'

// Get the directory name of the current module
const __dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Load a schema file
 * @param {string} schemaPath - Path to the schema file
 * @returns {Promise<Object>} - Schema object
 */
async function loadSchema(schemaPath) {
    return await readJsonFile(path.resolve(__dirname, schemaPath))
}

/**
 * Get the ACF schema
 * @returns {Promise<Object>} - ACF schema
 */
export async function getAcfSchema() {
    return await loadSchema('./acf-schema.json')
}

/**
 * Get a Drupal schema
 * @param {string} schemaName - Name of the schema (paragraph-type, field-storage, field-instance, form-display, view-display)
 * @returns {Promise<Object>} - Drupal schema
 */
export async function getDrupalSchema(schemaName) {
    return await loadSchema(`./drupal-schemas/${schemaName}.json`)
}

/**
 * Get all Drupal schemas
 * @returns {Promise<Object>} - Object containing all Drupal schemas
 */
export async function getAllDrupalSchemas() {
    const schemaNames = ['paragraph-type', 'field-storage', 'field-instance', 'form-display', 'view-display']

    const schemas = {}

    for (const name of schemaNames) {
        schemas[name] = await getDrupalSchema(name)
    }

    return schemas
}

/**
 * Get all schemas
 * @returns {Promise<Object>} - Object containing all schemas
 */
export async function getAllSchemas() {
    return {
        acf: await getAcfSchema(),
        drupal: await getAllDrupalSchemas()
    }
}

export default {
    getAcfSchema,
    getDrupalSchema,
    getAllDrupalSchemas,
    getAllSchemas
}
