/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {enableAutoUnmount, flushPromises, mount} from '@vue/test-utils'
import {afterEach, describe, expect, it} from 'vitest'
import {page} from '../../test/dropdown'
import EmojiPicker from './EmojiPicker.vue'

enableAutoUnmount(afterEach)

async function open(modelValue = '') {
    const wrapper = mount(EmojiPicker, {props: {modelValue, guildEmojis: [{id: '42', name: 'party'}]}, attachTo: document.body})
    await wrapper.get('[data-testid="emoji-picker-trigger"]').trigger('click')
    await flushPromises()
    await new Promise(done => setTimeout(done, 50))
    await flushPromises()
    return wrapper
}

describe('EmojiPicker', () => {
    it('offers the guild emoji first and picks one by its id', async () => {
        const wrapper = await open()
        await page().get('[data-testid="emoji-42"]').trigger('click')
        expect(wrapper.emitted('update:modelValue')).toEqual([['42']])
    })

    it('finds unicode emoji by name and picks the character', async () => {
        const wrapper = await open()
        await page().get('[data-testid="emoji-search"]').setValue('grinning face')
        await page().get('button[aria-label="grinning face"]').trigger('click')
        expect(wrapper.emitted('update:modelValue')).toEqual([['😀']])
    })

    it('shows the picked emoji on the button', () => {
        expect(mount(EmojiPicker, {props: {modelValue: '🎉'}}).text()).toContain('🎉')
        expect(mount(EmojiPicker, {props: {modelValue: '42'}}).get('img').attributes('src')).toContain('/emojis/42.webp')
    })
})
