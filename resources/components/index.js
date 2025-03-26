export function init(context = document) {
    console.log(context, 'test')
}

if (!import.meta.env.STORYBOOK) {
    init()
}
