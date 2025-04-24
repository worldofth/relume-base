import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { glob } from 'glob'

/**
 * Utility functions for schema converter
 */

/**
 * Read a JSON file and parse its contents
 * @param {string} filePath - Path to the JSON file
 * @returns {Promise<Object>} - Parsed JSON object
 */
export async function readJsonFile(filePath) {
    try {
        const content = await fs.readFile(filePath, 'utf8')
        return JSON.parse(content)
    } catch (error) {
        throw new Error(`Failed to read JSON file ${filePath}: ${error.message}`)
    }
}

/**
 * Write a JSON object to a file
 * @param {string} filePath - Path to write the file to
 * @param {Object} data - Data to write
 * @param {boolean} pretty - Whether to pretty-print the JSON
 * @returns {Promise<void>}
 */
export async function writeJsonFile(filePath, data, pretty = true) {
    try {
        await ensureDirectoryExists(path.dirname(filePath))
        const content = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data)
        await fs.writeFile(filePath, content, 'utf8')
    } catch (error) {
        throw new Error(`Failed to write JSON file ${filePath}: ${error.message}`)
    }
}

/**
 * Write a YAML object to a file
 * @param {string} filePath - Path to write the file to
 * @param {string} content - YAML content to write
 * @returns {Promise<void>}
 */
export async function writeYamlFile(filePath, content) {
    try {
        await ensureDirectoryExists(path.dirname(filePath))
        await fs.writeFile(filePath, content, 'utf8')
    } catch (error) {
        throw new Error(`Failed to write YAML file ${filePath}: ${error.message}`)
    }
}

/**
 * Ensure a directory exists, creating it if necessary
 * @param {string} dirPath - Path to the directory
 * @returns {Promise<void>}
 */
export async function ensureDirectoryExists(dirPath) {
    try {
        await fs.mkdir(dirPath, { recursive: true })
    } catch (error) {
        if (error.code !== 'EEXIST') {
            throw new Error(`Failed to create directory ${dirPath}: ${error.message}`)
        }
    }
}

/**
 * Find files matching a glob pattern
 * @param {string|string[]} patterns - Glob pattern(s) to match
 * @param {Object} options - Glob options
 * @returns {Promise<string[]>} - Array of matching file paths
 */
export async function findFiles(patterns, options = {}) {
    try {
        return await glob(patterns, options)
    } catch (error) {
        throw new Error(`Failed to find files matching pattern ${patterns}: ${error.message}`)
    }
}

/**
 * Get the directory name of the current module
 * @returns {string} - Directory name
 */
export function getDirname() {
    const __filename = fileURLToPath(import.meta.url)
    return path.dirname(__filename)
}

export default {
    readJsonFile,
    writeJsonFile,
    writeYamlFile,
    ensureDirectoryExists,
    findFiles,
    getDirname
}
