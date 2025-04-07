export function init(context = document) {
    console.log(context, 'test')

    const btn = context.querySelector('.js-btn')
    if (btn) {
        btn.addEventListener('click', function () {
            console.log('test click')
        })
    }
}

if (!import.meta.env.STORYBOOK) {
    init()
}
