/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {beforeEach, describe, expect, it} from 'vitest'
import {defineComponent, h, KeepAlive, nextTick, ref} from 'vue'
import SidebarLayout from './SidebarLayout.vue'
import {localComfortStorage, setComfortStorage} from '../../util/comfortStorage'
import ViewContent from './ViewContent.vue'

const Page = defineComponent({
    props: {title: {type: String, required: true}},
    setup: props => () => h(ViewContent, {title: props.title, subtitle: 'Sub'}, () => 'Body'),
})

describe('SidebarLayout', () => {
    beforeEach(() => localStorage.clear())

    it('shows the heading the page inside sets, and its own where none does', async () => {
        const withPage = mount(SidebarLayout, {props: {title: 'App'}, slots: {default: () => h(Page, {title: 'Tags'})}})
        await nextTick()
        expect(withPage.get('header').text()).toContain('Tags')
        expect(withPage.get('header').text()).toContain('Sub')

        const bare = mount(SidebarLayout, {props: {title: 'App'}, slots: {default: 'Body'}})
        expect(bare.get('header').text()).toContain('App')
    })

    it('opens the drawer from the menu button and closes it from the backdrop', async () => {
        const wrapper = mount(SidebarLayout, {slots: {sidebar: 'Links'}})
        await wrapper.get('header button').trigger('click')
        expect(wrapper.get('[data-testid="sidebar"]').classes()).toContain('rui-sidebar-open')
        await wrapper.get('[role="presentation"]').trigger('click')
        expect(wrapper.get('[data-testid="sidebar"]').classes()).not.toContain('rui-sidebar-open')
    })

    it('shrinks the sidebar and keeps that choice for the next visit', async () => {
        const wrapper = mount(SidebarLayout)
        await wrapper.get('[data-testid="sidebar-collapse"]').trigger('click')
        expect(wrapper.get('[data-testid="sidebar"]').classes()).toContain('lg:w-16')
        expect(localStorage.getItem('rui_sidebar_collapsed')).toBe('true')

        const next = mount(SidebarLayout)
        await nextTick()
        expect(next.get('[data-testid="sidebar"]').classes()).toContain('lg:w-16')
    })

    it('leaves the stored choice alone when it cannot shrink, and keeps nothing where declined', async () => {
        localStorage.setItem('rui_sidebar_collapsed', 'true')
        mount(SidebarLayout, {props: {collapsible: false}})
        await nextTick()
        expect(localStorage.getItem('rui_sidebar_collapsed')).toBe('true')

        localStorage.clear()
        setComfortStorage(null)
        await mount(SidebarLayout).get('[data-testid="sidebar-collapse"]').trigger('click')
        expect(localStorage.getItem('rui_sidebar_collapsed')).toBeNull()
        setComfortStorage(localComfortStorage)
    })

    it('closes the open drawer on Escape', async () => {
        const wrapper = mount(SidebarLayout, {attachTo: document.body})
        await wrapper.get('header button').trigger('click')
        document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))
        await nextTick()
        expect(wrapper.get('[data-testid="sidebar"]').classes()).not.toContain('rui-sidebar-open')
        wrapper.unmount()
    })

    it('shows the heading of a page kept alive again when it comes back', async () => {
        const First = defineComponent({name: 'First', render: () => h(ViewContent, {title: 'First'})})
        const Second = defineComponent({name: 'Second', render: () => h(ViewContent, {title: 'Second'})})
        const shown = ref<'first' | 'second'>('first')
        const wrapper = mount(SidebarLayout, {slots: {default: () => h(KeepAlive, null, [h(shown.value === 'first' ? First : Second)])}})
        await nextTick()
        expect(wrapper.get('header').text()).toContain('First')
        shown.value = 'second'
        await nextTick()
        expect(wrapper.get('header').text()).toContain('Second')
        shown.value = 'first'
        await nextTick()
        expect(wrapper.get('header').text()).toContain('First')
    })

    it('hands the sidebar slot a way to close the drawer', async () => {
        const wrapper = mount(SidebarLayout, {
            slots: {sidebar: ({close}: {close: () => void}) => h('button', {'data-testid': 'go', onClick: close}, 'Go')},
        })
        await wrapper.get('header button').trigger('click')
        await wrapper.get('[data-testid="go"]').trigger('click')
        expect(wrapper.get('[data-testid="sidebar"]').classes()).not.toContain('rui-sidebar-open')
    })
})
