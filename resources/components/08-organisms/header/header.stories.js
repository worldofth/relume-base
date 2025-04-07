export default {
    title: 'Relume/Header',
    component: window.ServerRender,
    args: {
        id: '@organisms/header/header.twig',
        title: 'Medium length hero heading goes here',
        description:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse varius enim in eros elementum tristique. Duis cursus, mi quis viverra ornare, eros dolor interdum nulla, ut commodo diam libero vitae erat.',
        button1_label: 'Button',
        button1_url: '#link1',
        button2_label: 'Button',
        button2_url: '#link2',
        image_path: 'https://d22po4pjz3o32e.cloudfront.net/placeholder-image.svg',
        image_alt: 'Relume placeholder image'
    }
}

export const header = {}
