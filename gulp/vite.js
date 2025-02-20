import { build, defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

function createConfig(config, watch) {
    let sourcemaps = !config.isProduction
    if (typeof config.manifest !== 'undefined') {
        sourcemaps = config.manifest
    }

    const conf = {
        mode: config.isProduction ? 'production' : 'development',
        postcss: {
            plugins: config.isProduction
                ? ['autoprefixer', 'postcss-easing-gradients', 'postcss-csso']
                : ['postcss-easing-gradients']
        },
        devSourcemap: true,
        publicDir: 'public',
        root: path.join('./', 'resources'),
        build: {
            emptyOutDir: true,
            outDir: path.resolve('./', config.dest.basePath + config.dest.components),
            assetsDir: '',
            sourcemap: sourcemaps,
            manifest: true,
            minify: config.isProduction,
            modulePreload: false,
            rollupOptions: {
                input: config.src.js
            },
            watch: watch
        },
        css: {
            preprocessCSS: {
                sass: {
                    silenceDeprecations: true,
                    quietDeps: true
                }
            }
        },
        plugins: [vue()],
        define: config.src.viteEnv || {}
    }

    if (typeof config.manifest !== 'undefined') {
        conf.build.rollupOptions.output = {
            entryFileNames: '[name].js',
            chunkFileNames: '[name].js',
            assetFileNames: '[name].[ext]'
        }
    }

    return conf
}

export function Vite(config, watch = false) {
    return function Vite(done) {
        build(defineConfig(createConfig(config, watch))).then(() => done())
    }
}
