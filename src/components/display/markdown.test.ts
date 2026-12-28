/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {renderMarkdown} from './markdown'

describe('renderMarkdown', () => {
    it('renders the GitHub flavour', () => {
        const html = renderMarkdown('# Title\n\n**bold** and `code`\n\n- one\n- two')
        expect(html).toContain('<h1>Title</h1>')
        expect(html).toContain('<strong>bold</strong>')
        expect(html).toContain('<code>code</code>')
        expect(html).toContain('<li>two</li>')
    })

    it('removes scripts, handlers and styles', () => {
        const html = renderMarkdown('<script>alert(1)</script><img src="x" onerror="alert(1)"><p style="color:red">hi</p>\n\n[x](javascript:alert(1))')
        expect(html).not.toContain('<script')
        expect(html).not.toContain('onerror')
        expect(html).not.toContain('style=')
        expect(html).not.toContain('href="javascript:')
    })

    it('opens links leaving the site in a new tab without an opener', () => {
        expect(renderMarkdown('[site](https://example.org)')).toContain('target="_blank" rel="external noopener noreferrer"')
        expect(renderMarkdown('[page](/tags)')).not.toContain('target=')
    })
    it('drops classes and ids that would place a link over the page', () => {
        const html = renderMarkdown('<a href="https://evil.example" class="fixed inset-0 z-50" id="top">x</a>')
        expect(html).not.toContain('class=')
        expect(html).not.toContain('id=')
    })

    it('keeps the language of a code block', () => {
        expect(renderMarkdown('```js\nlet x\n```')).toContain('class="language-js"')
    })

    it('removes form controls but keeps ticked-off tasks', () => {
        const html = renderMarkdown('<button>go</button><textarea>t</textarea><input type="text">\n\n- [x] done')
        expect(html).not.toContain('<button')
        expect(html).not.toContain('<textarea')
        expect(html).not.toContain('type="text"')
        expect(html).toMatch(/<input[^>]*type="checkbox"/)
    })

    it('opens a link in a new tab whatever order its attributes come in', () => {
        expect(renderMarkdown('<a title="x" href="https://example.org">x</a>')).toContain('target="_blank"')
    })

    it('ignores extensions added to the shared parser', async () => {
        const {marked} = await import('marked')
        marked.use({renderer: {strong: () => 'CHANGED'}})
        expect(renderMarkdown('**bold**')).toContain('<strong>bold</strong>')
    })
})
