/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import {nextTick} from 'vue'
import DragList from '../../components/input/DragList.vue'
import {ButtonStyle, ComponentType, type TopLevelComponent} from '../types'
import ComponentsEditor from './ComponentsEditor.vue'

function editor(components: TopLevelComponent[], props: Record<string, unknown> = {}) {
    const wrapper = mount(ComponentsEditor, {
        props: {modelValue: components, 'onUpdate:modelValue': (value: TopLevelComponent[]) => wrapper.setProps({modelValue: value}), ...props},
    })
    return wrapper
}

const latest = (wrapper: ReturnType<typeof editor>) => wrapper.props('modelValue') as TopLevelComponent[]

describe('ComponentsEditor', () => {
    it('adds the kinds a message may hold and nests into containers', async () => {
        const wrapper = editor([])
        await wrapper.get('[data-testid="component-add-container"]').trigger('click')
        await nextTick()
        expect(latest(wrapper)[0]).toMatchObject({type: ComponentType.CONTAINER})
        const inner = wrapper.get('[data-testid="component-block"]').findAll('[data-testid="component-add-separator"]')
        await inner[0]!.trigger('click')
        await nextTick()
        expect(latest(wrapper)[0]).toMatchObject({components: [{type: ComponentType.TEXT_DISPLAY}, {type: ComponentType.SEPARATOR}]})
    })

    it('offers only the allowed kinds, and marks other kinds a message holds', () => {
        const wrapper = editor([{type: ComponentType.FILE, file: {url: 'attachment://a.png'}}], {allowed: ['textDisplay', 'actionRow', 'linkButton']})
        const offered = wrapper.findAll('[data-testid^="component-add-"]').map(button => button.attributes('data-testid'))
        expect(offered).not.toContain('component-add-file')
        expect(offered).not.toContain('component-add-container')
        expect(wrapper.get('[data-testid="component-block"]').attributes('data-invalid')).toBeDefined()
    })

    it('offers only link buttons in a row where interaction buttons are not allowed', () => {
        const wrapper = editor([{type: ComponentType.ACTION_ROW, components: [{type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: 'Go', url: 'https://go.example'}]}], {allowed: ['actionRow', 'linkButton']})
        const offered = wrapper.get('[data-testid="component-block"]').findAll('[data-testid^="component-add-"]').map(button => button.attributes('data-testid'))
        expect(offered).toEqual(['component-add-linkButton'])
    })

    it('counts the reserved components and stops adding at the limit', () => {
        const texts = Array.from({length: 35}, () => ({type: ComponentType.TEXT_DISPLAY, content: 'x'}) as TopLevelComponent)
        const wrapper = editor(texts, {reserved: 5})
        expect(wrapper.get('[data-testid="components-count"]').text()).toContain('40')
        expect(wrapper.get('[data-testid="component-add-textDisplay"]').attributes('disabled')).toBeDefined()
        expect((wrapper.vm as unknown as {valid: boolean}).valid).toBe(true)
        expect(editor([...texts, texts[0]!], {reserved: 5}).get('[data-testid="components-count"]').classes()).toContain('text-error')
    })

    it('starts a section with an accessory the app allows, and offers none it could not fill', async () => {
        const wrapper = editor([], {allowed: ['textDisplay', 'section', 'linkButton']})
        await wrapper.get('[data-testid="component-add-section"]').trigger('click')
        await nextTick()
        expect(latest(wrapper)[0]).toMatchObject({accessory: {type: ComponentType.BUTTON, style: ButtonStyle.LINK}})
        const bare = editor([], {allowed: ['textDisplay', 'section']})
        expect(bare.find('[data-testid="component-add-section"]').exists()).toBe(false)
    })

    it('disables blocks that would not fit into the room left, also inside a container', () => {
        const texts = Array.from({length: 37}, () => ({type: ComponentType.TEXT_DISPLAY, content: 'x'}) as TopLevelComponent)
        const wrapper = editor([...texts, {type: ComponentType.CONTAINER, components: [{type: ComponentType.TEXT_DISPLAY, content: 'a'}]}])
        expect(wrapper.get('[data-testid="component-add-separator"]').attributes('disabled')).toBeUndefined()
        expect(wrapper.get('[data-testid="component-add-section"]').attributes('disabled')).toBeDefined()
        const inner = wrapper.findAll('[data-testid="component-block"]').find(block => block.find('[data-testid="component-add"]').exists())!
        expect(inner.get('[data-testid="component-add-section"]').attributes('disabled')).toBeDefined()
    })

    it('shows a black accent as black', () => {
        const wrapper = editor([{type: ComponentType.CONTAINER, accent_color: 0, components: [{type: ComponentType.TEXT_DISPLAY, content: 'a'}]}])
        expect(wrapper.find('input[type="color"]').element).toHaveProperty('value', '#000000')
    })

    it('shows the kind names the app sets', () => {
        const wrapper = editor([], {labels: {kinds: {separator: 'Line'}}})
        expect(wrapper.get('[data-testid="component-add-separator"]').text()).toContain('Line')
    })

    it('takes a component away', async () => {
        const wrapper = editor([{type: ComponentType.TEXT_DISPLAY, content: 'a'}, {type: ComponentType.SEPARATOR}])
        await wrapper.findAll('[data-testid="component-remove"]')[0]!.trigger('click')
        await nextTick()
        expect(latest(wrapper)).toEqual([{type: ComponentType.SEPARATOR}])
    })

    it('locks the lists of nested blocks while disabled', () => {
        const message: TopLevelComponent[] = [{
            type: ComponentType.CONTAINER,
            components: [
                {type: ComponentType.TEXT_DISPLAY, content: 'hi'},
                {type: ComponentType.MEDIA_GALLERY, items: [{media: {url: 'https://cdn.example/a.png'}}]},
                {type: ComponentType.ACTION_ROW, components: [{type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: 'Docs', url: 'https://docs.example'}]},
            ],
        }]
        const states = (props: Record<string, unknown>) => editor(message, props).findAllComponents(DragList).map(list => (list.props() as {disabled?: boolean}).disabled)

        expect(states({disabled: true})).toEqual([true, true, true, true])
        expect(states({})).toEqual([false, false, false, false])
    })
})
