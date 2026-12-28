/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {flushPromises, mount} from '@vue/test-utils'
import {describe, expect, it, vi} from 'vitest'
import {computed} from 'vue'
import {createI18n} from 'vue-i18n'
import {localeOptions, nativeNameOf} from '../../i18n/locales'
import LocaleSwitcher from './LocaleSwitcher.vue'

describe('locale names', () => {
    it('writes each language in itself', () => {
        expect(localeOptions(['de', 'en'])).toEqual([{code: 'de', nativeName: 'Deutsch'}, {code: 'en', nativeName: 'English'}])
        expect(nativeNameOf('xx-unknown')).toBeTruthy()
    })
})

describe('LocaleSwitcher', () => {
    it('switches the locale of plain vue-i18n', async () => {
        const i18n = createI18n({legacy: false, locale: 'en', messages: {en: {}, de: {}}, missingWarn: false, fallbackWarn: false})
        const wrapper = mount(LocaleSwitcher, {global: {plugins: [i18n]}, attachTo: document.body})
        expect(wrapper.text()).toContain('English')
        await wrapper.get('[data-testid="locale-switcher-trigger"]').trigger('click')
        await flushPromises()
        document.querySelector<HTMLElement>('[data-testid="locale-de"]')!.click()
        await flushPromises()
        expect(i18n.global.locale.value).toBe('de')
        expect(wrapper.emitted('change')).toEqual([['de']])
        wrapper.unmount()
    })

    it('switches through the setLocale of @nuxtjs/i18n and offers its configured languages', async () => {
        const i18n = createI18n({legacy: false, locale: 'en', messages: {en: {}}, missingWarn: false, fallbackWarn: false})
        const setLocale = vi.fn(async () => {})
        Object.assign(i18n.global, {setLocale, localeCodes: computed(() => ['de', 'en'])})
        const wrapper = mount(LocaleSwitcher, {global: {plugins: [i18n]}, attachTo: document.body})
        await wrapper.get('[data-testid="locale-switcher-trigger"]').trigger('click')
        await flushPromises()
        document.querySelector<HTMLElement>('[data-testid="locale-de"]')!.click()
        await flushPromises()
        expect(setLocale).toHaveBeenCalledWith('de')
        expect(i18n.global.locale.value).toBe('en')
        wrapper.unmount()
    })
})
