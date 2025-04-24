# Schema Converter

A JavaScript library for converting generic schema configurations to WordPress ACF and Drupal paragraph configurations.

## Installation

```bash
npm install
```

## Requirements

- Node.js v22 or higher

## Schemas

The library includes JSON schemas that define the structure of the input and output configurations:

### Input Schema

- `documents/schema.json` - Defines the structure of the generic component configuration files

### Output Schemas

#### ACF Schema

- `schemas/acf-schema.json` - Defines the structure of the WordPress ACF field group configuration

#### Drupal Schemas

- `schemas/drupal-schemas/paragraph-type.json` - Defines the structure of Drupal paragraph type configuration
- `schemas/drupal-schemas/field-storage.json` - Defines the structure of Drupal field storage configuration
- `schemas/drupal-schemas/field-instance.json` - Defines the structure of Drupal field instance configuration
- `schemas/drupal-schemas/form-display.json` - Defines the structure of Drupal form display configuration
- `schemas/drupal-schemas/view-display.json` - Defines the structure of Drupal view display configuration

## Usage

### API

The library provides a JavaScript API for converting configuration files:

```javascript
import { convertConfig, convertConfigFiles, validateConfig } from 'schema-converter';

// Convert a single configuration file
const result = await convertConfig('./path/to/config.json', {
  outputFormat: 'both', // 'acf', 'drupal', or 'both'
});
console.log(result);

// Convert multiple files using glob patterns
const results = await convertConfigFiles(
  './resources/components/**/*.config.json',
  './output',
  {
    outputFormat: 'both',
    overwrite: true,
  }
);
console.log(`Converted ${results.length} files`);

// Validate a configuration against the schema
try {
  await validateConfig('./path/to/config.json');
  console.log('Configuration is valid');
} catch (error) {
  console.error('Configuration is invalid:', error.message);
}
```

### Example Script

Here's an example script that converts all configuration files in a directory:

```javascript
// convert.js
import { convertConfigFiles } from 'schema-converter';

async function main() {
  try {
    const results = await convertConfigFiles(
      './resources/components/**/*.config.json',
      './output',
      {
        schemaPath: './documents/schema.json',
        outputFormat: 'both',
      }
    );

    console.log('Conversion results:');
    results.forEach(result => {
      if (result.success) {
        console.log(`✅ ${result.file} -> ${result.componentName}`);
      } else {
        console.log(`❌ ${result.file}: ${result.error}`);
      }
    });

    console.log(`\nConverted ${results.filter(r => r.success).length} of ${results.length} files`);
  } catch (error) {
    console.error('Conversion failed:', error.message);
  }
}

main();
```

Run the script with:

```bash
node convert.js
```

## API Reference

### convertConfig(config, options)

Converts a single configuration file or object to ACF and Drupal formats.

- `config` (string|object): Path to config file or config object
- `options` (object): Conversion options
  - `schemaPath` (string): Path to schema file (default: './documents/schema.json')
  - `outputFormat` (string): Output format, one of 'acf', 'drupal', or 'both' (default: 'both')
  - `acfOptions` (object): Options for ACF converter
    - `prefix` (string): Prefix for ACF field keys (default: 'component_')
  - `drupalOptions` (object): Options for Drupal converter
    - `prefix` (string): Prefix for Drupal field names (default: 'component_')
  - `overwrite` (boolean): Whether to overwrite existing files (default: true)

Returns a Promise that resolves to an object containing the converted configurations.

### convertConfigFiles(patterns, outputDir, options)

Converts multiple configuration files using glob patterns.

- `patterns` (string|string[]): Glob pattern(s) to match config files
- `outputDir` (string): Directory to write output files
- `options` (object): Same as for convertConfig

Returns a Promise that resolves to an array of results, one for each file.

### validateConfig(config, schemaPath)

Validates a configuration against the schema.

- `config` (object|string): Config object or path to config file
- `schemaPath` (string): Path to schema file (default: './documents/schema.json')

Returns a Promise that resolves to true if valid, or throws an error if invalid.

## Output Format

### ACF Output

The ACF output is a JSON file that can be imported into WordPress using ACF's JSON sync feature.

### Drupal Output

The Drupal output is a set of YAML files that can be imported into Drupal using the Configuration Management system.
