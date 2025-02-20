import gulp from 'gulp'
import { copyAssets, svgStore, watchSvgs, watchAssets } from './gulp/assets.js'
import { Vite } from './gulp/vite.js'
import { ImportVars } from './gulp/import-vars.js'

let config = {
    isProduction: true,
    src: {
        basePath: './resources/',

        //storybook
        staticAssets: 'assets/',

        // assets
        fonts: 'assets/fonts/*.*',
        svgicons: 'assets/svgicons/*.svg',
        images: 'assets/images/**/*.*',

        // js
        js: {
            main: './resources/components/index.js',
            styles: './resources/components/main.scss'
        }
    },
    dest: {
        basePath: 'web/themes/custom/serco_plus_impact',

        //assets
        components: '/dist',
        fonts: '/fonts',
        images: '/images'
    }
}

const build = gulp.parallel(Vite(config), gulp.series(svgStore(config), copyAssets(config)))
const watch = gulp.parallel(Vite(config, true), watchAssets(config))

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

gulp.task('serv', gulp.parallel(watchSvgs(config), startStorybook))
gulp.task('preStorybookBuild', svgStore(config))

// ===== Figma variables import =====

const variableImportConfig = {
    inputFile: './variables.json',
    exportDetails: [
        {
            name: 'Primitive colours',
            path: './var-export-tests/colours/_primitive-colours.scss',
            modeMap: {
                light: 'default'
            }
        },
        {
            name: 'Semantic colours',
            path: './var-export-tests/colours/_semantic-colours.scss',
            modeMap: {
                light: 'default'
            }
        },
        {
            name: 'Primitive numbers',
            path: './var-export-tests/colours/_primative-numbers.scss',
            modeMap: {
                light: 'default'
            },
            filterLabel: (label) => {
                return ['Number'].includes(label)
            }
        },
        {
            name: 'Atoms',
            groupByPaths: {
                breadcrumb: './var-export-tests/atoms/_breadcrumb.scss',
                notification: './var-export-tests/atoms/_notification.scss',
                button: './var-export-tests/atoms/_button.scss',
                checkbox: './var-export-tests/atoms/_checkbox.scss',
                chips: './var-export-tests/atoms/_chips.scss',
                radio: './var-export-tests/atoms/_radio.scss',
                'text-field': './var-export-tests/atoms/_text-field.scss',
                dropdown: './var-export-tests/atoms/_dropdown.scss',
                indicator: './var-export-tests/atoms/_indicator.scss',
                search: './var-export-tests/atoms/_search.scss',
                switch: './var-export-tests/atoms/_switch.scss',
                tabs: './var-export-tests/atoms/_tabs.scss',
                menu: './var-export-tests/atoms/_menu.scss',
                list: './var-export-tests/atoms/_list.scss',
                divider: './var-export-tests/atoms/_divider.scss',
                dialog: './var-export-tests/atoms/_dialog.scss'
            }
        }
    ]
}

function importVars(done) {
    ImportVars(variableImportConfig.exportDetails, variableImportConfig.inputFile).then(done)
}

gulp.task('importVars', importVars)
