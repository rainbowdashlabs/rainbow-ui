/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import NavSidebar from './NavSidebar.vue'
import {activeLinkKey, isActiveLink, type NavEntry, type NavLink} from './navigation'

const link = (key: string, to: string, extra: Partial<NavLink> = {}): NavLink => ({kind: 'link', key, label: key, to, ...extra})

const ENTRIES: NavEntry[] = [
    link('home', '/'),
    link('tags', '/tags', {badge: 3}),
    {kind: 'group', key: 'settings', label: 'Settings', links: [link('general', '/settings/general'), link('access', '/settings/access')]},
]

describe('navigation', () => {
    it('lights a link for its page and the pages below it, the root only for itself', () => {
        expect(isActiveLink(link('tags', '/tags'), '/tags/7')).toBe(true)
        expect(isActiveLink(link('tags', '/tags'), '/tagsearch')).toBe(false)
        expect(isActiveLink(link('home', '/'), '/tags')).toBe(false)
    })

    it('picks the most specific link', () => {
        expect(activeLinkKey([link('a', '/settings'), link('b', '/settings/access')], '/settings/access/roles')).toBe('b')
    })

    it('falls back to the path of a link whose target is a route object', () => {
        expect(activeLinkKey([link('x', '/', {to: {name: 'tag'}, path: '/tag'} as Partial<NavLink>)], '/tag/1')).toBe('x')
    })
})

describe('NavSidebar', () => {
    it('opens the group that holds the page shown and marks the page', () => {
        const wrapper = mount(NavSidebar, {props: {entries: ENTRIES, currentPath: '/settings/access'}})
        expect(wrapper.get('[data-testid="nav-group-settings"]').attributes('aria-expanded')).toBe('true')
        expect(wrapper.get('[data-testid="nav-access"]').attributes('aria-current')).toBe('page')
        expect(wrapper.get('[data-testid="nav-home"]').attributes('aria-current')).toBeUndefined()
    })

    it('keeps a group closed until it is opened', async () => {
        const wrapper = mount(NavSidebar, {props: {entries: ENTRIES, currentPath: '/tags'}})
        expect(wrapper.find('[data-testid="nav-general"]').exists()).toBe(false)
        await wrapper.get('[data-testid="nav-group-settings"]').trigger('click')
        expect(wrapper.find('[data-testid="nav-general"]').exists()).toBe(true)
    })

    it('shows the count of a link and keeps labels as titles when shrunk', () => {
        const wrapper = mount(NavSidebar, {props: {entries: ENTRIES, currentPath: '/', collapsed: true}})
        const tags = wrapper.get('[data-testid="nav-tags"]')
        expect(tags.text()).toContain('3')
        expect(tags.attributes('title')).toBe('tags')
        expect(wrapper.find('[data-testid="nav-general"]').exists()).toBe(true)
    })
})
