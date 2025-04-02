import gulp from 'gulp'
import { svgStore, watchSvgs } from './gulp/assets.mjs'
import { Vite } from './gulp/vite.mjs'

let config = {
    isProduction: true,
    src: {
        basePath: '.',

        // assets
        svgicons: '/resources/assets/svgicons/*.svg',

        // js
        vite: {
            main: './resources/components/index.js',
            styles: './resources/components/main.scss'
        }
    },
    dest: {
        basePath: '.',

        //assets
        components: '/compiled',
        images: '/images'
    },
    manifest: false
}

const build = gulp.parallel(Vite(config), svgStore(config))
const watch = gulp.parallel(Vite(config, true), watchSvgs(config))

gulp.task('watch', watch)
gulp.task('build', build)
gulp.task('default', () => {})

// ===== Storybook =====

import { spawn } from 'child_process'

function startStorybook() {
    spawn('npm', ['run', 'storybook'], {
        stdio: 'inherit'
    })
}

function startTwigRender() {
    spawn('npm', ['run', 'twig-render'], {
        stdio: 'ignore'
    })
}

gulp.task('serv', gulp.parallel(watchSvgs(config), startTwigRender, startStorybook))
gulp.task('preStorybookBuild', svgStore(config))
