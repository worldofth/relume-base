# Relume Base - Multi-CMS Component System

A MVP frontend system that enables cross-platform component development using Twig templates, Storybook integration, and automated schema conversion for WordPress ACF and Drupal paragraphs.

## Overview

This system allows you to:

- Write Twig-based templates that are server-rendered and displayed in Storybook
- Convert component configurations between WordPress ACF and Drupal paragraph formats
- Leverage Relume's prebuilt components as a foundation for design-dev collaboration
- Reuse the same components across WordPress and Drupal projects

## Architecture

- **Frontend**: Twig templates with Storybook integration
- **Build System**: Gulp-based asset pipeline with Vite integration
- **Schema Converter**: JSON-to-ACF/Drupal configuration converter
- **Styling**: Tailwind CSS with Relume UI components
- **Component Structure**: Atomic design methodology (atoms → organisms)

## Quick Start

```bash
# Install dependencies
npm install

# Start development server with Storybook
npm run storybook

# Watch for changes during development
npm run watch

# Build for production
npm run build

# Start PHP server for Twig rendering
npm run twig-render
```

## Component Development

Components are organized using atomic design principles in `/resources/components/`:

```
06-atoms/          # Basic UI elements (buttons, inputs)
07-molecules/      # Component combinations
08-organisms/      # Complex components (headers, sections)
```

Each component includes:
- `component.twig` - Template file
- `component.stories.js` - Storybook configuration
- `config.json` - Schema definition for CMS conversion

## Schema Conversion

The built-in schema converter transforms component configurations:

```bash
# Convert component configs to ACF/Drupal formats
node testconvert.js
```

Outputs:
- **ACF**: JSON files for WordPress field groups
- **Drupal**: YAML files for paragraph bundles, field storage, and displays

## Dependencies

- **Relume**: `@relume_io/relume-tailwind` and `@relume_io/relume-ui`
- **Storybook**: Component development environment
- **Tailwind CSS**: Utility-first styling
- **Twig**: PHP templating engine
- **Gulp**: Build automation

## Project Structure

```
resources/components/    # Component library
schema-converter/       # CMS conversion utilities
output-test/           # Generated ACF/Drupal configs
.storybook/           # Storybook configuration
gulp/                 # Build tasks
```

This system bridges design and development workflows by providing industry-standard prebuilt components that can be consistently deployed across different CMS platforms.