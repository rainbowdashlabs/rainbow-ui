/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import TagPicker from './TagPicker.vue'

function picker(modelValue: string[], props: Record<string, unknown> = {}) {
    return mount(TagPicker, {props: {modelValue, 'onUpdate:modelValue': () => undefined, ...props}})
}

function lastModel(wrapper: ReturnType<typeof picker>) {
    return wrapper.emitted('update:modelValue')?.at(-1)?.[0]
}

async function type(wrapper: ReturnType<typeof picker>, text: string) {
    const input = wrapper.get('input')
    await input.trigger('focus')
    await input.setValue(text)
    return input
}

describe('TagPicker', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    it('adds what is typed, trimmed, on enter', async () => {
        const wrapper = picker(['one'])
        const input = await type(wrapper, '  two  ')
        await input.trigger('keydown', {key: 'Enter'})
        expect(lastModel(wrapper)).toEqual(['one', 'two'])
        expect((input.element as HTMLInputElement).value).toBe('')
    })

    it('ignores blank input', async () => {
        const wrapper = picker([])
        const input = await type(wrapper, '   ')
        await input.trigger('keydown', {key: 'Enter'})
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('rejects a tag already there in another case', async () => {
        const wrapper = picker(['Krile'])
        const input = await type(wrapper, 'krile')
        await input.trigger('keydown', {key: 'Enter'})
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
        expect((input.element as HTMLInputElement).value).toBe('')
    })

    it('offers matching suggestions without the taken ones, at most eight', async () => {
        const suggestions = ['Alias', ...Array.from({length: 10}, (_, index) => `alpha${index}`)]
        const wrapper = picker(['alias'], {suggestions})
        await type(wrapper, 'al')
        const offered = wrapper.findAll('button').map(button => button.text()).filter(text => text.startsWith('al') || text === 'Alias')
        expect(offered).toHaveLength(8)
        expect(offered).not.toContain('Alias')
    })

    it('adds a picked suggestion', async () => {
        const wrapper = picker([], {suggestions: ['category']})
        await type(wrapper, 'cat')
        await wrapper.findAll('button').find(button => button.text() === 'category')!.trigger('click')
        expect(lastModel(wrapper)).toEqual(['category'])
    })

    it('hides the suggestions a moment after the field is left', async () => {
        const wrapper = picker([], {suggestions: ['category']})
        const input = await type(wrapper, 'cat')
        await input.trigger('blur')
        vi.advanceTimersByTime(250)
        await wrapper.vm.$nextTick()
        expect(wrapper.findAll('button').some(button => button.text() === 'category')).toBe(false)
    })

    it('removes exactly the tag whose button is pressed', async () => {
        const wrapper = picker(['one', 'two', 'three'])
        await wrapper.findAll('button[aria-label="Remove"]')[1]!.trigger('click')
        expect(lastModel(wrapper)).toEqual(['one', 'three'])
    })

    it('offers neither input nor remove buttons while disabled', () => {
        const wrapper = picker(['one'], {disabled: true})
        expect(wrapper.find('input').exists()).toBe(false)
        expect(wrapper.find('button').exists()).toBe(false)
    })

    it('takes its own remove label', () => {
        expect(picker(['one'], {removeLabel: 'Drop'}).find('button[aria-label="Drop"]').exists()).toBe(true)
    })
})
