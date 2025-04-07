export default {
    title: 'Example/Button',
    tags: ['autodocs'],
    component: window.ServerRender,
    args: {
        id: '@atoms/button/button.twig',
        label: 'Hello World'
    }
}

export const Button = {}

export const Secondary = {
    args: {
        variant: 'secondary'
    }
}

export const SecondaryAlt = {
    args: {
        variant: 'secondary-alt'
    }
}

export const tertiary = {
    args: {
        variant: 'tertiary'
    }
}

export const link = {
    args: {
        variant: 'link'
    }
}

export const linkAlt = {
    args: {
        variant: 'link-alt'
    }
}

export const ghost = {
    args: {
        variant: 'ghost'
    }
}
