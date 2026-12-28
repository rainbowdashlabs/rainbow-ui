/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** @vitest-environment node */
import {describe, expect, it} from 'vitest'
import {createSSRApp, h} from 'vue'
import {renderToString} from 'vue/server-renderer'
import ProseExcerpt from './ProseExcerpt.vue'

describe('ProseExcerpt on the server', () => {
    it('renders a body given as HTML into the page', async () => {
        const html = await renderToString(createSSRApp({render: () => h(ProseExcerpt, {html: '<p>Already clean</p>'})}))
        expect(html).toContain('<p>Already clean</p>')
    })

    it('renders a body given as markdown into the page', async () => {
        const html = await renderToString(createSSRApp({render: () => h(ProseExcerpt, {markdown: '**bold**'})}))
        expect(html).toContain('<strong>bold</strong>')
    })
})
