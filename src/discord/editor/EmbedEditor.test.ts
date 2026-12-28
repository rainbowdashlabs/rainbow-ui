/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import {nextTick} from 'vue'
import DragList from '../../components/input/DragList.vue'
import type {EmbedMessage} from '../payload'
import EmbedEditor from './EmbedEditor.vue'

function editor(message: EmbedMessage, props: Record<string, unknown> = {}) {
    const wrapper = mount(EmbedEditor, {
        props: {modelValue: message, 'onUpdate:modelValue': (value: EmbedMessage) => wrapper.setProps({modelValue: value}), ...props},
    })
    return wrapper
}

const latest = (wrapper: ReturnType<typeof editor>) => wrapper.props('modelValue') as EmbedMessage

describe('EmbedEditor', () => {
    it('adds embeds and blocks and sends each change out', async () => {
        const wrapper = editor({embeds: []})
        await wrapper.get('[data-testid="embed-add"]').trigger('click')
        await nextTick()
        expect(latest(wrapper).embeds).toHaveLength(1)
        await wrapper.get('[data-testid="embed-add-title"]').trigger('click')
        await nextTick()
        expect(latest(wrapper).embeds[0]).toHaveProperty('title', '')
    })

    it('offers only the blocks the app allows', () => {
        const wrapper = editor({embeds: [{}]}, {allowed: ['title', 'description']})
        const offered = wrapper.findAll('[data-testid^="embed-add-"]').map(button => button.attributes('data-testid'))
        expect(offered).toEqual(expect.arrayContaining(['embed-add-title', 'embed-add-description']))
        expect(offered).not.toContain('embed-add-image')
    })

    it('stops adding embeds at ten and marks a message over the limits', async () => {
        const wrapper = editor({embeds: Array.from({length: 10}, () => ({description: 'd'.repeat(700)}))})
        expect(wrapper.get('[data-testid="embed-add"]').attributes('disabled')).toBeDefined()
        expect(wrapper.get('[data-testid="embed-total"]').classes()).toContain('text-error')
        expect((wrapper.vm as unknown as {valid: boolean}).valid).toBe(false)
    })

    it('takes a model from outside as its new state', async () => {
        const wrapper = editor({embeds: []})
        await wrapper.setProps({modelValue: {content: 'from outside', embeds: [{title: 'T'}]}})
        await nextTick()
        expect(wrapper.findAll('[data-testid^="embed-remove-"]')).toHaveLength(1)
    })

    it('keeps JSON as typed while the reader is in the field, and takes the model form on leaving it', async () => {
        const wrapper = editor({embeds: [{title: 'x'}]})
        await wrapper.findAll('[role="tab"]')[1]!.trigger('click')
        const panel = wrapper.get('[data-testid="json-panel"]')
        const typing = '{"embeds":[{"title":"x","author":{}}]}'
        await panel.setValue(typing)
        await nextTick()
        expect((panel.element as HTMLTextAreaElement).value).toBe(typing)
        await panel.trigger('blur')
        expect((panel.element as HTMLTextAreaElement).value).toBe(JSON.stringify({embeds: [{title: 'x'}]}, null, 2))
    })

    it('keeps the timestamp an instant through the local time field', async () => {
        const wrapper = editor({embeds: [{timestamp: '2026-12-24T17:58:00.000Z'}]})
        await nextTick()
        const field = wrapper.get('[data-testid="embed-editor"] input[type="time"]')
        await field.setValue('10:15')
        await nextTick()
        const stamp = latest(wrapper).embeds[0]!.timestamp!
        expect(stamp.endsWith('Z')).toBe(true)
        expect(new Date(stamp).getHours()).toBe(10)
        expect(new Date(stamp).getMinutes()).toBe(15)
    })

    it('shows at the image block why its address is refused', async () => {
        const wrapper = editor({embeds: [{title: 'T', image: {url: ''}}]})
        const block = () => wrapper.get('[data-testid="embed-image-url"]').element.closest('section')!
        expect(block().getAttribute('data-invalid')).not.toBeNull()
        expect(block().textContent).toContain('Required.')
        await wrapper.get('[data-testid="embed-image-url"]').setValue('ftp://a.example/x.png')
        await nextTick()
        expect(block().textContent).toContain('Discord does not accept this address.')
    })

    it('marks a block the app does not allow that came in from outside', () => {
        const wrapper = editor({embeds: [{title: 'T', image: {url: 'https://a.example/x.png'}}]}, {allowed: ['title']})
        expect((wrapper.vm as unknown as {valid: boolean}).valid).toBe(false)
    })

    it('shows the texts the app sets in place of the kit\'s', () => {
        const wrapper = editor({embeds: [{}]}, {labels: {addEmbed: 'More', embedBlocks: {title: 'Heading'}}})
        expect(wrapper.get('[data-testid="embed-add"]').text()).toBe('More')
        expect(wrapper.get('[data-testid="embed-add-title"]').text()).toContain('Heading')
    })

    it('reads JSON typed into its JSON view, and marks what does not read', async () => {
        const wrapper = editor({embeds: []})
        await wrapper.findAll('[role="tab"]')[1]!.trigger('click')
        const panel = wrapper.get('[data-testid="json-panel"]')
        await panel.setValue('{"messages":[{"data":{"content":"hi","embeds":[{"title":"Pasted"}]}}]}')
        await nextTick()
        expect(latest(wrapper)).toEqual({content: 'hi', embeds: [{title: 'Pasted'}]})
        await panel.setValue('{"embeds": 3')
        expect(wrapper.get('[data-testid="json-problem"]').text()).not.toBe('')
        expect(latest(wrapper)).toEqual({content: 'hi', embeds: [{title: 'Pasted'}]})
    })

    it('locks every block and field list while disabled', () => {
        const message: EmbedMessage = {embeds: [{fields: [{name: 'a', value: 'b'}, {name: 'c', value: 'd'}]}, {}]}
        const lists = (props: Record<string, unknown>) => editor(message, props).findAllComponents(DragList)

        expect(lists({disabled: true}).map(list => (list.props() as {disabled?: boolean}).disabled)).toEqual([true, true])
        expect(lists({}).map(list => (list.props() as {disabled?: boolean}).disabled)).toEqual([false, false])
        expect(editor(message, {disabled: true}).get('fieldset').attributes()).toHaveProperty('disabled')
    })
})
