/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {flushPromises, mount} from '@vue/test-utils'
import {describe, expect, it, vi} from 'vitest'
import CodeSnippet from './CodeSnippet.vue'

describe('CodeSnippet', () => {
    it('offers no copy button unless asked to', () => {
        expect(mount(CodeSnippet, {slots: {default: 'x'}}).find('button').exists()).toBe(false)
    })

    it('copies the shown text, or the given code, and marks it copied', async () => {
        const writeText = vi.fn(() => Promise.resolve())
        Object.defineProperty(navigator, 'clipboard', {value: {writeText}, configurable: true})
        const shown = mount(CodeSnippet, {props: {copyable: true}, slots: {default: 'npm run verify'}})
        await shown.get('[data-testid="code-copy"]').trigger('click')
        await flushPromises()
        expect(writeText).toHaveBeenLastCalledWith('npm run verify')
        expect(shown.get('[data-testid="code-copy"]').attributes('aria-label')).toBe('Copied')

        const given = mount(CodeSnippet, {props: {copyable: true, code: 'secret-free'}, slots: {default: 'shown'}})
        await given.get('[data-testid="code-copy"]').trigger('click')
        expect(writeText).toHaveBeenLastCalledWith('secret-free')
    })

    it('shows that copying failed where the clipboard refuses', async () => {
        Object.defineProperty(navigator, 'clipboard', {value: {writeText: () => Promise.reject(new Error('denied'))}, configurable: true})
        const wrapper = mount(CodeSnippet, {props: {copyable: true}, slots: {default: 'x'}})
        await wrapper.get('[data-testid="code-copy"]').trigger('click')
        await flushPromises()
        expect(wrapper.get('[data-testid="code-copy"]').attributes('aria-label')).toBe('Copying failed')

        Object.defineProperty(navigator, 'clipboard', {value: undefined, configurable: true})
        const insecure = mount(CodeSnippet, {props: {copyable: true}, slots: {default: 'x'}})
        await insecure.get('[data-testid="code-copy"]').trigger('click')
        await flushPromises()
        expect(insecure.get('[data-testid="code-copy"]').attributes('aria-label')).toBe('Copying failed')
    })
})
