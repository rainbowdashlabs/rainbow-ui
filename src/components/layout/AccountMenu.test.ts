/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {flushPromises, mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import AccountMenu from './AccountMenu.vue'

describe('AccountMenu', () => {
    it('shows the initial where there is no picture', () => {
        expect(mount(AccountMenu, {props: {name: 'nora'}}).get('[data-testid="account-menu-trigger"]').text()).toContain('N')
    })

    it('offers signing out and emits it', async () => {
        const wrapper = mount(AccountMenu, {props: {name: 'Nora', logout: true}, attachTo: document.body})
        await wrapper.get('[data-testid="account-menu-trigger"]').trigger('click')
        await flushPromises()
        const logout = document.querySelector<HTMLElement>('[data-testid="account-logout"]')
        expect(logout?.textContent).toContain('Sign out')
        logout!.click()
        expect(wrapper.emitted('logout')).toHaveLength(1)
        wrapper.unmount()
    })
})
