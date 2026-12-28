/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import DiscordComponents from './DiscordComponents.vue'
import {ButtonStyle, ComponentType, type TopLevelComponent} from './types'

const MESSAGE: TopLevelComponent[] = [{
    type: ComponentType.CONTAINER,
    accent_color: 0xff0000,
    components: [
        {type: ComponentType.TEXT_DISPLAY, content: '## Hello'},
        {
            type: ComponentType.SECTION,
            components: [{type: ComponentType.TEXT_DISPLAY, content: 'Beside'}],
            accessory: {type: ComponentType.THUMBNAIL, media: {url: 'https://img.example/t.png'}},
        },
        {type: ComponentType.MEDIA_GALLERY, items: [{media: {url: 'https://img.example/1.png'}}, {media: {url: 'https://img.example/2.png'}}]},
        {type: ComponentType.SEPARATOR, divider: true, spacing: 2},
        {type: ComponentType.FILE, file: {url: 'attachment://a.txt'}},
        {
            type: ComponentType.ACTION_ROW,
            components: [
                {type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: 'Docs', url: 'https://docs.example'},
                {type: ComponentType.BUTTON, style: ButtonStyle.PRIMARY, label: 'Vote', custom_id: 'vote'},
            ],
        },
    ],
}]

describe('DiscordComponents', () => {
    it('draws a container with what it holds', () => {
        const wrapper = mount(DiscordComponents, {props: {components: MESSAGE}})
        expect(wrapper.get('[data-testid="discord-container"]').attributes('style')).toContain('#ff0000')
        expect(wrapper.get('h2').text()).toBe('Hello')
        expect(wrapper.text()).toContain('Beside')
        expect(wrapper.findAll('img').map(image => image.attributes('src'))).toEqual(['https://img.example/t.png', 'https://img.example/1.png', 'https://img.example/2.png'])
        expect(wrapper.find('hr').classes()).toContain('my-4')
        expect(wrapper.text()).toContain('File (not shown in the preview)')
    })

    it('opens only link buttons, never loading the file', () => {
        const wrapper = mount(DiscordComponents, {props: {components: MESSAGE}})
        const links = wrapper.findAll('a')
        expect(links.map(link => link.attributes('href'))).toEqual(['https://docs.example'])
        expect(wrapper.text()).toContain('Vote')
        expect(wrapper.html()).not.toContain('attachment://')
    })

    it('draws a link button with an address that is no web address as a plain button', () => {
        const wrapper = mount(DiscordComponents, {props: {components: [{
            type: ComponentType.ACTION_ROW,
            components: [{type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: 'Evil', url: 'javascript:alert(1)'}],
        }]}})
        expect(wrapper.find('a').exists()).toBe(false)
        expect(wrapper.text()).toContain('Evil')
    })

    it('keeps a spoiler container covered and inert until opened', async () => {
        const wrapper = mount(DiscordComponents, {props: {components: [{
            type: ComponentType.CONTAINER,
            spoiler: true,
            components: [{type: ComponentType.ACTION_ROW, components: [{type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: 'Go', url: 'https://go.example'}]}],
        }]}})
        expect(wrapper.find('[inert]').exists()).toBe(true)
        expect(wrapper.get('[data-testid="spoiler-cover"]').text()).toBe('Spoiler')
        await wrapper.get('[data-testid="spoiler-cover"]').trigger('click')
        expect(wrapper.find('[inert]').exists()).toBe(false)
        expect(wrapper.find('a[href="https://go.example"]').exists()).toBe(true)
    })

    it('covers spoiler pictures of thumbnails and galleries', async () => {
        const wrapper = mount(DiscordComponents, {props: {components: [
            {type: ComponentType.SECTION, components: [{type: ComponentType.TEXT_DISPLAY, content: 'x'}], accessory: {type: ComponentType.THUMBNAIL, media: {url: 'https://img.example/t.png'}, spoiler: true}},
            {type: ComponentType.MEDIA_GALLERY, items: [{media: {url: 'https://img.example/1.png'}, spoiler: true}, {media: {url: 'https://img.example/2.png'}}]},
        ]}})
        expect(wrapper.findAll('[data-testid="spoiler-cover"]')).toHaveLength(2)
        await wrapper.findAll('[data-testid="spoiler-cover"]')[1]!.trigger('click')
        expect(wrapper.findAll('[data-testid="spoiler-cover"]')).toHaveLength(1)
    })
})
