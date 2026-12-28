/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {enableAutoUnmount, flushPromises, mount} from '@vue/test-utils'
import {afterEach, describe, expect, it} from 'vitest'
import {page} from '../../test/dropdown'
import GuildSwitcher from './GuildSwitcher.vue'

enableAutoUnmount(afterEach)

const GUILDS = [
    {id: '1', name: 'Rainbow Dash Labs', iconUrl: 'https://cdn.example/1.png', accessLabel: 'Owner'},
    {id: '2', name: 'Second Guild', accessLabel: 'Manager'},
]

describe('GuildSwitcher', () => {
    it('shows the current guild and offers the others', async () => {
        const wrapper = mount(GuildSwitcher, {props: {guilds: GUILDS, current: '1'}, attachTo: document.body})
        expect(wrapper.text()).toContain('Rainbow Dash Labs')
        expect(wrapper.text()).toContain('Owner')
        await wrapper.get('[data-testid="guild-switcher-trigger"]').trigger('click')
        await flushPromises()
        expect(page().find('[data-testid="guild-1"]').exists()).toBe(false)
        expect(page().get('[data-testid="guild-2"]').text()).toContain('SG')
        await page().get('[data-testid="guild-2"]').trigger('click')
        expect(wrapper.emitted('switch')).toEqual([['2']])
    })

    it('shows that there is no other guild', async () => {
        const wrapper = mount(GuildSwitcher, {props: {guilds: GUILDS.slice(0, 1), current: '1'}, attachTo: document.body})
        await wrapper.get('[data-testid="guild-switcher-trigger"]').trigger('click')
        await flushPromises()
        expect(page().text()).toContain('No other servers.')
    })
})
