/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import EmailInput from './EmailInput.vue'

describe('EmailInput', () => {
    it('is an email field with the email autocomplete', () => {
        const input = mount(EmailInput, {props: {modelValue: ''}}).get('input')
        expect(input.attributes('type')).toBe('email')
        expect(input.attributes('autocomplete')).toBe('email')
    })

    it('writes what is typed back', async () => {
        const wrapper = mount(EmailInput, {props: {modelValue: ''}})
        await wrapper.get('input').setValue('someone@example.org')
        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['someone@example.org'])
    })
})
