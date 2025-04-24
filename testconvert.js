import { convertConfigFiles } from './schema-converter/index.js'

async function main() {
    try {
        const results = await convertConfigFiles(
            './resources/components/primitives/08-organisms/header/header-01/config.json',
            './output-test'
        )

        console.log('Conversion results:')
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

main()
