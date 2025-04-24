import { convertConfigFiles, schemas } from './index.js'
import path from 'path'
import { fileURLToPath } from 'url'

// Get the directory name of the current module
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Example usage of the schema converter
async function main() {
    // Example 1: Convert config files
    try {
        // Convert all config.json files in the resources directory
        const results = await convertConfigFiles(
            path.join(__dirname, '../resources/components/**/**/config.json'),
            path.join(__dirname, 'output'),
            {
                schemaPath: path.join(__dirname, '../documents/schema.json'),
                outputFormat: 'both',
                acfOptions: {
                    prefix: 'component_'
                },
                drupalOptions: {
                    prefix: 'component_'
                }
            }
        )

        // Print the results
        console.log('Conversion results:')
        results.forEach((result) => {
            if (result.success) {
                console.log(`✅ ${result.file} -> ${result.componentName}`)
            } else {
                console.log(`❌ ${result.file}: ${result.error}`)
            }
        })

        console.log(`\nConverted ${results.filter((r) => r.success).length} of ${results.length} files`)
    } catch (error) {
        console.error('Conversion failed:', error.message)
    }
}

// Run the example
main()
