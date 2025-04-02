const easingGradient = require('./gulp/postcss-easing-gradient/index.cjs')
const tailwind = require('tailwindcss')

module.exports = {
    plugins: [easingGradient(), tailwind()]
}
