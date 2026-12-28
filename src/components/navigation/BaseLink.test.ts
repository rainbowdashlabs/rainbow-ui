/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {afterEach, describe, expect, it} from 'vitest'
import {defineComponent, h} from 'vue'
import {setLinkComponent} from '../../composables/linkComponent'
import BaseLink from './BaseLink.vue'

const StubLink = defineComponent({
    props: {to: {type: [String, Object], required: true}},
    setup: (props, {slots}) => () => h('a', {'data-stub': JSON.stringify(props.to)}, slots.default?.()),
})

afterEach(() => setLinkComponent(null))

describe('BaseLink', () => {
    it('draws a route with the link component the app set', () => {
        setLinkComponent(StubLink)
        const wrapper = mount(BaseLink, {props: {to: {name: 'tag', params: {id: 1}}}, slots: {default: 'Tag'}})
        expect(wrapper.get('a').attributes('data-stub')).toBe('{"name":"tag","params":{"id":1}}')
        expect(wrapper.text()).toBe('Tag')
    })

    it('is a plain anchor for an external address, even with a link component', () => {
        setLinkComponent(StubLink)
        const wrapper = mount(BaseLink, {props: {to: 'https://example.org'}})
        expect(wrapper.get('a').attributes('href')).toBe('https://example.org')
        expect(wrapper.get('a').attributes('data-stub')).toBeUndefined()
    })

    it('is a plain anchor without a link component', () => {
        expect(mount(BaseLink, {props: {to: '/theme'}}).get('a').attributes('href')).toBe('/theme')
    })
})
