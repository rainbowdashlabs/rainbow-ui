/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {enableAutoUnmount, flushPromises, mount} from '@vue/test-utils'
import {afterEach, describe, expect, it} from 'vitest'
import {options, page} from '../../test/dropdown'
import RoleSelect from './RoleSelect.vue'
import type {DiscordRole} from './types'

enableAutoUnmount(afterEach)

const ROLES: DiscordRole[] = [
    {id: '1', name: 'Member', color: 0, position: 1},
    {id: '2', name: 'Mod', color: 0x00ff00, position: 5},
    {id: '3', name: 'Admin', color: 0xff0000, position: 9},
    {id: '4', name: 'Bot', color: 0, position: 3, managed: true},
]

async function open(modelValue = '', abovePosition?: number) {
    const wrapper = mount(RoleSelect, {props: {modelValue, roles: ROLES, abovePosition}, attachTo: document.body})
    await wrapper.get('[data-testid="role-select-trigger"]').trigger('click')
    await flushPromises()
    return wrapper
}

describe('RoleSelect', () => {
    it('lists the roles highest first in their colours', async () => {
        await open()
        expect(options().map(option => option.text())).toEqual(['Admin', 'Mod', 'Bot', 'Member'])
        expect(page().get('[data-testid="role-2"] span[style]').attributes('style')).toContain('#00ff00')
    })

    it('locks roles at or above the given position and managed ones', async () => {
        await open('', 5)
        const locked = options().filter(option => option.attributes('data-disabled') !== undefined).map(option => option.text())
        expect(locked).toEqual(['Admin', 'Mod', 'Bot'])
    })

    it('picks a role', async () => {
        const wrapper = await open()
        await page().get('[data-testid="role-1"]').trigger('click')
        await flushPromises()
        expect(wrapper.emitted('update:modelValue')).toEqual([['1']])
    })

    it('shows the raw id of a role that is gone', () => {
        const wrapper = mount(RoleSelect, {props: {modelValue: '77', roles: ROLES}})
        expect(wrapper.text()).toContain('Unknown role')
        expect(wrapper.text()).toContain('77')
    })
})
