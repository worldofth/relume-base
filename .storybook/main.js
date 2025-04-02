import { mergeConfig } from 'vite'
import preact from '@preact/preset-vite'

/** @type { import('@storybook/preact-vite').StorybookConfig } */
const config = {
    stories: ['../resources/components/**/*.mdx', '../resources/components/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
    addons: ['@storybook/addon-essentials', '@chromatic-com/storybook', '@storybook/experimental-addon-test'],
    framework: {
        name: '@storybook/preact-vite',
        options: {}
    },
    async viteFinal(config) {
        return mergeConfig(config, {
            plugins: [preact()]
        })
    }
}

export default config
