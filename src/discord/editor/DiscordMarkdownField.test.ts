/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import DiscordMarkdownField from './DiscordMarkdownField.vue'

describe('DiscordMarkdownField', () => {
    it('marks the selection from the toolbar', async () => {
        const wrapper = mount(DiscordMarkdownField, {props: {modelValue: 'say hi', 'onUpdate:modelValue': (value: string) => wrapper.setProps({modelValue: value})}, attachTo: document.body})
        const field = wrapper.get('[data-testid="markdown-field"]').element as HTMLTextAreaElement
        field.setSelectionRange(4, 6)
        await wrapper.get('[data-testid="format-bold"]').trigger('click')
        expect(wrapper.props('modelValue')).toBe('say **hi**')
        wrapper.unmount()
    })

    it('counts characters against a limit', () => {
        const wrapper = mount(DiscordMarkdownField, {props: {modelValue: 'abc', limit: 2}})
        const counter = wrapper.get('[data-testid="markdown-counter"]')
        expect(counter.text()).toContain('3')
        expect(counter.classes()).toContain('text-error')
    })
})
