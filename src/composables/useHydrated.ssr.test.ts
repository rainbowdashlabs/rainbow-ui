/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** @vitest-environment node */
import {describe, expect, it} from 'vitest'
import {createSSRApp, defineComponent, h} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {useHydrated} from './useHydrated'

describe('useHydrated on the server', () => {
    it('reads false without any probe, as the first render in the browser does', async () => {
        const Reader = defineComponent({
            setup() {
                const hydrated = useHydrated()
                return () => h('p', hydrated.value ? 'browser' : 'server')
            },
        })
        expect(await renderToString(createSSRApp(Reader))).toBe('<p>server</p>')
    })
})
