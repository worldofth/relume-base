import { useState, useEffect, useRef } from 'preact/hooks'
import { init } from '../resources/components/index'

export const ServerRender = (fetchPath) => ({
    id,
    ...props
}) => {
    const [render, setRender] = useState('')
    const ref = useRef(null)

    useEffect(() => {
        getRender()

        async function getRender() {
            const body = new FormData()
            body.append('id', id)
            body.append('context', JSON.stringify(props))
            let data = await fetch(fetchPath, {
                method: 'POST',
                body
            })

            const html = await data.text()

            setRender(html)
        }
    }, [id, props])

    // useEffect(() => {
    //     if(!render) {
    //         return
    //     }

    //     if(ref.current) {
    //         init(ref.current)
    //     }
    // }, [render])

    return <div ref={ref} dangerouslySetInnerHTML={{__html:render}}></div>
}
