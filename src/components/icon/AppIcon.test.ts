/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import {defineComponent, h} from 'vue'
import AppIcon from './AppIcon.vue'

const PhFireTruck = defineComponent({
    props: {weight: String},
    setup: (props, {attrs}) => () => h('i', {...attrs, 'data-weight': props.weight}),
})

describe('AppIcon', () => {
    it('draws a FontAwesome icon from a pair and passes the class on to the svg', () => {
        const wrapper = mount(AppIcon, {props: {icon: ['fas', 'check']}, attrs: {class: 'h-4'}})
        expect(wrapper.get('svg').attributes('data-icon')).toBe('check')
        expect(wrapper.get('svg').classes()).toContain('h-4')
    })

    it('takes a bare name as FontAwesome solid', () => {
        expect(mount(AppIcon, {props: {icon: 'trash'}}).get('svg').attributes('data-icon')).toBe('trash')
    })

    it('draws a Phosphor icon from the component the app registered, in its fill weight', () => {
        const wrapper = mount(AppIcon, {props: {icon: 'ph:fire-truck'}, global: {components: {PhFireTruck}}})
        expect(wrapper.get('i').attributes('data-weight')).toBe('fill')
    })
})
