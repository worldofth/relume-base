/** @type { import('@storybook/preact').Preview } */
const preview = {
    parameters: {
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i
            }
        }
    }
}

import '../resources/components/main.scss'

const serverPath = 'http://127.0.0.1:6007'

import { ServerRender } from './serverRender'
window.ServerRender = ServerRender(serverPath)

export default preview
