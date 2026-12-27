/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import DiscordEmbed from './DiscordEmbed.vue'

describe('DiscordEmbed', () => {
    it('draws the parts of an embed with its colour bar', () => {
        const wrapper = mount(DiscordEmbed, {
            props: {
                embed: {
                    title: 'Title', url: 'https://example.org', description: 'Some **text**', color: 0x5865f2,
                    author: {name: 'Author'}, footer: {text: 'Footer'}, image: {url: 'https://img.example/a.png'},
                    timestamp: '2024-01-10T12:00:00Z',
                },
            },
        })
        expect(wrapper.get('[data-testid="discord-embed"]').attributes('style')).toContain('#5865f2')
        expect(wrapper.get('a[href="https://example.org"]').text()).toBe('Title')
        expect(wrapper.find('strong').text()).toBe('text')
        expect(wrapper.text()).toContain('Author')
        expect(wrapper.text()).toContain('Footer')
        expect(wrapper.find('time').exists()).toBe(true)
        expect(wrapper.find('img[src="https://img.example/a.png"]').exists()).toBe(true)
    })

    it('puts up to three inline fields in a row and a full field on its own', () => {
        const field = (inline: boolean) => ({name: 'n', value: 'v', inline})
        const wrapper = mount(DiscordEmbed, {props: {embed: {fields: [field(true), field(true), field(true), field(true), field(false)]}}})
        const rows = wrapper.findAll('[data-testid="embed-field-row"]')
        expect(rows.map(row => row.classes().find(name => name.startsWith('grid-cols-')) ?? 'one')).toEqual(['grid-cols-3', 'one', 'one'])
    })

    it('links and loads only web addresses', () => {
        const wrapper = mount(DiscordEmbed, {
            props: {
                embed: {
                    title: 'Title', url: 'javascript:alert(1)', author: {name: 'Author', url: 'javascript:alert(2)', icon_url: 'javascript:x'},
                    image: {url: 'data:text/html,x'},
                },
            },
        })
        expect(wrapper.findAll('a')).toHaveLength(0)
        expect(wrapper.findAll('img')).toHaveLength(0)
        expect(wrapper.text()).toContain('Title')
        expect(wrapper.text()).toContain('Author')
    })

    it('draws a linked title without a link inside the link', () => {
        const wrapper = mount(DiscordEmbed, {props: {embed: {title: 'see https://a.example', url: 'https://b.example'}}})
        expect(wrapper.findAll('a').map(link => link.attributes('href'))).toEqual(['https://b.example'])
    })
})
