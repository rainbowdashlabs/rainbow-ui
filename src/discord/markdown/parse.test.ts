/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {parseDiscordMarkdown, parseInline} from './parse'

describe('parseInline', () => {
    it('reads the inline formatting, nested and side by side', () => {
        expect(parseInline('***both*** __u__ ~~s~~ ||sp|| `c`')).toEqual([
            {kind: 'bold', children: [{kind: 'italic', children: [{kind: 'text', text: 'both'}]}]},
            {kind: 'text', text: ' '},
            {kind: 'underline', children: [{kind: 'text', text: 'u'}]},
            {kind: 'text', text: ' '},
            {kind: 'strike', children: [{kind: 'text', text: 's'}]},
            {kind: 'text', text: ' '},
            {kind: 'spoiler', children: [{kind: 'text', text: 'sp'}]},
            {kind: 'text', text: ' '},
            {kind: 'code', text: 'c'},
        ])
    })

    it('leaves underscores inside a word alone', () => {
        expect(parseInline('snake_case_name')).toEqual([{kind: 'text', text: 'snake_case_name'}])
    })

    it('reads mentions, emoji, timestamps and links', () => {
        const nodes = parseInline('<@1> <@!2> <@&3> <#4> <a:spin:5> <t:1700000000:R> <t:1700000000> @here [site](https://x.org) https://a.b/c.')
        expect(nodes.filter(node => node.kind !== 'text')).toEqual([
            {kind: 'user', id: '1'},
            {kind: 'user', id: '2'},
            {kind: 'role', id: '3'},
            {kind: 'channel', id: '4'},
            {kind: 'emoji', animated: true, name: 'spin', id: '5'},
            {kind: 'timestamp', seconds: 1700000000, style: 'R'},
            {kind: 'timestamp', seconds: 1700000000, style: 'f'},
            {kind: 'here'},
            {kind: 'link', url: 'https://x.org', children: [{kind: 'text', text: 'site'}]},
            {kind: 'url', url: 'https://a.b/c'},
        ])
    })

    it('takes escaped marks as text and refuses links that are not web addresses', () => {
        expect(parseInline('\\*no\\*')).toEqual([{kind: 'text', text: '*no*'}])
        expect(parseInline('[x](javascript:alert(1))').some(node => node.kind === 'link')).toBe(false)
    })
})

describe('nested emphasis', () => {
    it('keeps bold inside italic and italic inside underline', () => {
        expect(parseInline('*a **b** c*')).toEqual([{kind: 'italic', children: [
            {kind: 'text', text: 'a '},
            {kind: 'bold', children: [{kind: 'text', text: 'b'}]},
            {kind: 'text', text: ' c'},
        ]}])
        expect(parseInline('__a *b* c__')).toEqual([{kind: 'underline', children: [
            {kind: 'text', text: 'a '},
            {kind: 'italic', children: [{kind: 'text', text: 'b'}]},
            {kind: 'text', text: ' c'},
        ]}])
    })

    it('leaves a mark inside code alone', () => {
        expect(parseInline('*a `*` b*')).toEqual([{kind: 'italic', children: [{kind: 'text', text: 'a '}, {kind: 'code', text: '*'}, {kind: 'text', text: ' b'}]}])
    })
})

describe('edges of Discord markdown', () => {
    it('keeps a timestamp no date can hold as text', () => {
        expect(parseInline('<t:9999999999999>')).toEqual([{kind: 'text', text: '<t:9999999999999>'}])
    })

    it('takes an indented line under a list item as more of that item', () => {
        const [list] = parseDiscordMarkdown('- a\n  more text\n- b')
        expect(list).toEqual({kind: 'list', ordered: false, start: 1, items: [
            [{kind: 'paragraph', children: [{kind: 'text', text: 'a'}, {kind: 'break'}, {kind: 'text', text: 'more text'}]}],
            [{kind: 'paragraph', children: [{kind: 'text', text: 'b'}]}],
        ]})
    })

    it('never puts a link inside the text of another', () => {
        const [link] = parseInline('[see https://a.example](https://b.example)')
        expect(link).toEqual({kind: 'link', url: 'https://b.example', children: [{kind: 'text', text: 'see https://a.example'}]})
        expect(parseInline('https://a.example', false)).toEqual([{kind: 'text', text: 'https://a.example'}])
    })
})

describe('parseDiscordMarkdown', () => {
    it('reads headings, subtext, quotes, lists and code blocks', () => {
        const blocks = parseDiscordMarkdown('# H1\n-# small\n> q1\n> q2\n- a\n  - b\n1. one\n```js\nlet x\n```\n>>> rest\nmore')
        expect(blocks.map(block => block.kind)).toEqual(['heading', 'subtext', 'quote', 'list', 'list', 'codeblock', 'quote'])
        expect(blocks[5]).toEqual({kind: 'codeblock', language: 'js', text: 'let x'})
        const nested = blocks[3] as Extract<typeof blocks[number], {kind: 'list'}>
        expect(nested.items[0]!.map(block => block.kind)).toEqual(['paragraph', 'list'])
    })

    it('keeps every line break and empty line', () => {
        expect(parseDiscordMarkdown('one\ntwo\n\nthree').map(block => block.kind)).toEqual(['paragraph', 'blank', 'paragraph'])
    })

    it('takes a heading mark without a space as text', () => {
        expect(parseDiscordMarkdown('#tag')[0]!.kind).toBe('paragraph')
    })
})
