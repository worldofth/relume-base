import { build, defineConfig } from 'vite'
import path from 'path'

function createConfig(config, watch) {
    let sourcemaps = !config.isProduction

    const conf = {
        mode: config.isProduction ? 'production' : 'development',
        postcss: {
            plugins: config.isProduction
                ? ['autoprefixer', 'postcss-easing-gradients', 'postcss-csso']
                : ['postcss-easing-gradients']
        },
        devSourcemap: true,
        publicDir: 'public',
        root: path.resolve(config.src.basePath),
        build: {
            emptyOutDir: false,
            outDir: path.resolve('./', config.dest.basePath + config.dest.components),
            assetsDir: '',
            sourcemap: sourcemaps,
            manifest: true,
            minify: config.isProduction,
            modulePreload: false,
            rollupOptions: {
                input: config.src.vite
            },
            watch: watch
        },
        css: {
            devSourcemap: true,
            preprocessorOptions: {
                scss: {
                    quietDeps: true
                }
            }
        },
        define: config.src.viteEnv || {}
    }

    conf.build.rollupOptions.output = {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]'
    }

    return conf
}

export function Vite(config, watch = false) {
    return function Vite(done) {
        build(defineConfig(createConfig(config, watch))).then(() => done())
    }
}
