/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import DiscordMarkdown from './DiscordMarkdown.vue'

describe('DiscordMarkdown', () => {
    it('builds markup from the text and never takes HTML from it', () => {
        const wrapper = mount(DiscordMarkdown, {props: {content: '**bold** <img src=x onerror=alert(1)>'}})
        expect(wrapper.find('strong').text()).toBe('bold')
        expect(wrapper.find('img').exists()).toBe(false)
        expect(wrapper.text()).toContain('<img src=x onerror=alert(1)>')
    })

    it('draws mentions by the names it is given, else by the id', () => {
        const wrapper = mount(DiscordMarkdown, {
            props: {content: '<@1> <@&2> <#3> <@9>', mentions: {users: [{id: '1', name: 'Nora'}], roles: [{id: '2', name: 'Mods', color: 0xff0000, position: 1}], channels: [{id: '3', name: 'general', kind: 'TEXT'}]}},
        })
        expect(wrapper.text()).toContain('@Nora')
        expect(wrapper.text()).toContain('@Mods')
        expect(wrapper.text()).toContain('general')
        expect(wrapper.text()).toContain('@9')
    })

    it('opens a spoiler on a click', async () => {
        const wrapper = mount(DiscordMarkdown, {props: {content: '||secret||'}})
        expect(wrapper.find('.invisible').exists()).toBe(true)
        await wrapper.get('[role="button"]').trigger('click')
        expect(wrapper.find('.invisible').exists()).toBe(false)
    })

    it('opens links in a new tab without an opener', () => {
        const link = mount(DiscordMarkdown, {props: {content: '[site](https://example.org)'}}).get('a')
        expect(link.attributes('href')).toBe('https://example.org')
        expect(link.attributes('target')).toBe('_blank')
        expect(link.attributes('rel')).toContain('noopener')
    })

    it('draws custom emoji and timestamps', () => {
        const wrapper = mount(DiscordMarkdown, {props: {content: '<:wave:123> <t:0:d>'}})
        expect(wrapper.get('img').attributes('src')).toContain('/emojis/123.webp')
        expect(wrapper.get('time').attributes('datetime')).toBe('1970-01-01T00:00:00.000Z')
    })

    it('draws only the inline formatting where asked', () => {
        const wrapper = mount(DiscordMarkdown, {props: {content: '# big **title**', inline: true}})
        expect(wrapper.find('h1').exists()).toBe(false)
        expect(wrapper.find('strong').text()).toBe('title')
    })

    it('labels a closed spoiler and opens it on Space without scrolling', async () => {
        const wrapper = mount(DiscordMarkdown, {props: {content: '||secret||'}})
        const spoiler = wrapper.get('[role="button"]')
        expect(spoiler.attributes('aria-label')).toBe('Spoiler')
        const event = new KeyboardEvent('keydown', {key: ' ', cancelable: true})
        spoiler.element.dispatchEvent(event)
        await wrapper.vm.$nextTick()
        expect(event.defaultPrevented).toBe(true)
        expect(wrapper.find('[role="button"]').exists()).toBe(false)
    })

    it('survives text that is no valid timestamp or list', () => {
        const wrapper = mount(DiscordMarkdown, {props: {content: '<t:9999999999999>\n- a\n  more'}})
        expect(wrapper.text()).toContain('<t:9999999999999>')
        expect(wrapper.get('li').text()).toContain('more')
    })

    it('draws links as text where asked', () => {
        expect(mount(DiscordMarkdown, {props: {content: '[x](https://a.example) https://b.example', links: false}}).find('a').exists()).toBe(false)
    })
})
