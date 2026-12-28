/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** @vitest-environment node */
import {describe, expect, it} from 'vitest'
import {createSSRApp, h} from 'vue'
import {createI18n} from 'vue-i18n'
import {renderToString} from 'vue/server-renderer'
import {setHydrationProbe} from '../composables/useHydrated'
import DiscordMarkdown from './DiscordMarkdown.vue'

describe('DiscordMarkdown on the server', () => {
    it('renders the text and leaves timestamps for the reader\'s clock', async () => {
        setHydrationProbe(() => true)
        const app = createSSRApp({render: () => h(DiscordMarkdown, {content: '**bold** <t:0:d>'})})
        app.use(createI18n({legacy: false, locale: 'en', messages: {en: {}}}))
        const html = await renderToString(app)
        setHydrationProbe(() => false)
        expect(html).toContain('bold</strong>')
        expect(html).toMatch(/<time[^>]*datetime="1970-01-01T00:00:00.000Z"[^>]*><\/time>/)
    })
})
