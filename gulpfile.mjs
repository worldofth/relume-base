import gulp from 'gulp'
import { svgStore, watchSvgs } from './gulp/assets.mjs'
import { Vite } from './gulp/vite.mjs'
import { ImportVars } from './gulp/import-vars.mjs'

let config = {
    isProduction: true,
    src: {
        basePath: '.',

        // assets
        svgicons: '/svgicons/*.svg',

        // js
        vite: {
            main: './components/_patterns/index.js',
            styles: './components/_patterns/main.scss'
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
        stdio: 'inherit'
    })
}

gulp.task('serv', gulp.parallel(watchSvgs(config), startTwigRender, startStorybook))
gulp.task('preStorybookBuild', svgStore(config))

// ===== Figma variables import =====

const fontWeightMap = {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700
}

const caseMap = {
    original: 'normal'
}

const fontFamilyMap = {
    Lora: 'var(--font-family-showcase)',
    'Avenir Next LT Pro': 'var(--font-family-heading)',
    Roboto: 'var(--font-family-body)'
}

const fontSizeMap = {
    'heading-1': 'var(--font-size-10)',
    'heading-2': 'var(--font-size-09)',
    'heading-3': 'var(--font-size-08)',
    'heading-4': 'var(--font-size-07)',
    'heading-5': 'var(--font-size-06)',
    'heading-6': 'var(--font-size-05)',
    'body-lg': 'var(--font-size-04)',
    'body-md': 'var(--font-size-03)',
    'body-sm': 'var(--font-size-02)',
    'body-xsm': 'var(--font-size-01)',
    testimonial: 'var(--font-size-testimonial)',
    statistics: 'var(--font-size-statistics)'
}

const basePath = './components/_patterns/01-design-tokens/variables'

const variableImportConfig = {
    inputFile: import.meta.dirname + '/variables.json',
    exportDetails: [
        {
            name: 'Primitive colours',
            paths: [basePath + '/colours/_primitive-colours.json', basePath + '/colours/_primitive-colours.scss'],
            modeMap: {
                light: 'default'
            },
            filterLabel: (label) => {
                return !isNaN(label)
            },
            orderLabels: (a, b) => {
                return a.localeCompare(b)
            }
        },
        {
            name: 'Semantic colours',
            paths: [basePath + '/colours/_semantic-colours.json', basePath + '/colours/_semantic-colours.scss'],
            modeMap: {
                light: 'default'
            },
            orderLabels: (a, b) => {
                return a.localeCompare(b)
            }
        },
        {
            name: 'Typography',
            paths: basePath + '/typography/_type.scss',
            labelParse: (label) => {
                return label.replace('size-size', 'size')
            },
            valueParse: (val, label, group) => {
                if (label.includes('font-size') && !isNaN(val)) {
                    let calcVal = val / 10

                    if (Math.floor(calcVal) !== calcVal && calcVal.toString().split('.')[1].length > 2) {
                        calcVal = calcVal.toFixed(2)
                    }

                    return `${calcVal}rem`
                }

                if (label.includes('lineHeight') && !isNaN(val)) {
                    let calcVal = val / 100

                    if (Math.floor(calcVal) !== calcVal && calcVal.toString().split('.')[1].length > 2) {
                        calcVal = +calcVal.toFixed(2)
                    }

                    return calcVal
                }

                if (label.includes('letterSpacing') && !isNaN(val)) {
                    if (val === 0) {
                        return val
                    }

                    return `${val / 100}em`
                }

                if (label.includes('fontWeight')) {
                    const mapped = fontWeightMap[val.toLowerCase()]
                    return mapped || val
                }

                if (label.includes('textCase')) {
                    const mapped = caseMap[val.toLowerCase()]
                    return mapped || val
                }

                if (label.includes('textDecoration')) {
                    return val.toLowerCase()
                }

                if (label.includes('fontFamily')) {
                    const mapped = fontFamilyMap[val]
                    return mapped || val
                }

                if (label.includes('fontSize') && group) {
                    const key = Object.keys(fontSizeMap).find((el) => group.includes(el))
                    const mapped = fontSizeMap[key]
                    return mapped || val
                }

                return val
            },
            filterLabel: (label) => {
                return ['lineHeightUnit', 'letterSpacingUnit', 'global-gb-heading-1', 'body-md-hover'].includes(label)
            }
        },
        {
            name: 'Semantic conditions',
            paths: basePath + '/numbers/_semantic-conditions.scss',
            valueParse: (val) => {
                if (!isNaN(val)) {
                    return `${val}px`
                }
                return val
            },
            orderLabels: (a, b) => {
                return a.localeCompare(b)
            }
        },
        {
            name: 'Primitive numbers',
            paths: basePath + '/numbers/_primative-numbers.scss',
            modeMap: {
                'mode-1': 'default'
            },
            filterLabel: (label) => {
                return ['number'].includes(label.toLowerCase())
            },
            valueParse: (val) => {
                if (!isNaN(val)) {
                    return `${val}px`
                }
                return val
            }
        },
        {
            name: 'Atoms',
            groupByPaths: {
                breadcrumb: basePath + '/atoms/_breadcrumb.scss',
                notification: basePath + '/atoms/_notification.scss',
                'button-menu': basePath + '/atoms/_button-menu.scss',
                button: {
                    paths: basePath + '/atoms/_button.scss',
                    filterLabel: (label) => {
                        return label.includes('button-menu')
                    }
                },
                checkbox: basePath + '/atoms/_checkbox.scss',
                chips: basePath + '/atoms/_chips.scss',
                radio: basePath + '/atoms/_radio.scss',
                'text-field': basePath + '/atoms/_text-field.scss',
                dropdown: basePath + '/atoms/_dropdown.scss',
                indicator: basePath + '/atoms/_indicator.scss',
                search: basePath + '/atoms/_search.scss',
                tabs: basePath + '/atoms/_tabs.scss',
                menu: basePath + '/atoms/_menu.scss',
                list: basePath + '/atoms/_list.scss',
                divider: basePath + '/atoms/_divider.scss',
                dialog: basePath + '/atoms/_dialog.scss',
                'table-tabs': basePath + '/atoms/_table-tabs.scss',
                carousel: basePath + '/atoms/_carousel.scss',
                pagination: basePath + '/atoms/_pagination.scss',
                accordion: basePath + '/atoms/_accordion.scss',
                table: basePath + '/atoms/_table.scss'
            },
            orderLabels: (a, b) => {
                return a.localeCompare(b)
            },
            filterLabel: (label) => {
                return label.toLowerCase().includes('string')
            }
        }
    ]
}

function importVars(done) {
    ImportVars(variableImportConfig.exportDetails, variableImportConfig.inputFile).then(done)
}

gulp.task('importVars', importVars)
