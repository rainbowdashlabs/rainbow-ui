/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {enableAutoUnmount, flushPromises, mount} from '@vue/test-utils'
import {afterEach, describe, expect, it} from 'vitest'
import {ancestry, buildTree, isSelectable, visibleRows} from './channelTree'
import ChannelSelect from './ChannelSelect.vue'
import type {DiscordChannel} from './types'

enableAutoUnmount(afterEach)

const CHANNELS: DiscordChannel[] = [
    {id: 'c1', name: 'Text', kind: 'CATEGORY'},
    {id: 'general', name: 'general', kind: 'TEXT', parent: 'c1', selectable: true},
    {id: 'thread', name: 'a thread', kind: 'THREAD', parent: 'general', selectable: true},
    {id: 'empty', name: 'Empty', kind: 'CATEGORY'},
    {id: 'loose', name: 'loose', kind: 'TEXT', selectable: true},
]

describe('channel tree', () => {
    it('puts loose channels first and leaves out empty categories', () => {
        expect(buildTree(CHANNELS).map(node => node.channel.id)).toEqual(['loose', 'c1'])
    })

    it('opens categories and keeps threads shut until asked', () => {
        const rows = visibleRows(buildTree(CHANNELS), new Set(), new Set(), '')
        expect(rows.map(row => row.node.channel.id)).toEqual(['loose', 'c1', 'general'])
        const searched = visibleRows(buildTree(CHANNELS), new Set(), new Set(), 'thread')
        expect(searched.map(row => row.node.channel.id)).toEqual(['c1', 'general', 'thread'])
    })

    it('finds the channels above one', () => {
        expect(ancestry(buildTree(CHANNELS), 'thread').map(node => node.channel.id)).toEqual(['c1', 'general', 'thread'])
    })
})

describe('ChannelSelect', () => {
    it('shows the picked channel with where it sits', () => {
        const wrapper = mount(ChannelSelect, {props: {modelValue: 'thread', channels: CHANNELS}})
        expect(wrapper.text()).toContain('a thread')
        expect(wrapper.text()).toContain('Text › general')
    })

    it('shows the raw id of a channel that is gone', () => {
        const wrapper = mount(ChannelSelect, {props: {modelValue: '999', channels: CHANNELS}})
        expect(wrapper.text()).toContain('Unknown channel')
        expect(wrapper.text()).toContain('999')
    })

    it('picks with the keys and offers no channel where asked', async () => {
        const wrapper = mount(ChannelSelect, {props: {modelValue: '', channels: CHANNELS, noneLabel: 'None'}, attachTo: document.body})
        await wrapper.get('button').trigger('click')
        await flushPromises()
        const search = wrapper.get('input')
        await search.trigger('keydown', {key: 'ArrowDown'})
        await search.trigger('keydown', {key: 'Enter'})
        expect(wrapper.emitted('update:modelValue')).toEqual([['loose']])
    })

    it('lets a channel be picked when the app sets no selectable flag', () => {
        const plain: DiscordChannel[] = [{id: 'c', name: 'Cat', kind: 'CATEGORY'}, {id: 'x', name: 'x', kind: 'TEXT', parent: 'c'}]
        const rows = visibleRows(buildTree(plain), new Set(), new Set(), '')
        expect(rows.map(row => row.node.channel.id)).toEqual(['c', 'x'])
        expect(isSelectable(plain[0]!)).toBe(false)
        expect(isSelectable(plain[1]!)).toBe(true)
    })
})
