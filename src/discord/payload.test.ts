/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {parseComponents, parseEmbedMessage, toJson} from './payload'
import {ComponentType, type TopLevelComponent} from './types'
import {componentMessageIssues} from './validate'

describe('parseEmbedMessage', () => {
    it('reads a message, a list of embeds, a single embed and a builder export', () => {
        expect(parseEmbedMessage('{"content":"hi","embeds":[{"title":"T"}]}')).toEqual({ok: true, value: {content: 'hi', embeds: [{title: 'T'}]}})
        expect(parseEmbedMessage('[{"description":"D"}]')).toEqual({ok: true, value: {embeds: [{description: 'D'}]}})
        expect(parseEmbedMessage('{"title":"T","color":255}')).toEqual({ok: true, value: {embeds: [{title: 'T', color: 255}]}})
        expect(parseEmbedMessage('{"messages":[{"data":{"content":"x","embeds":[]}}]}')).toEqual({ok: true, value: {content: 'x', embeds: []}})
    })

    it('leaves out what is of the wrong kind and keeps fields walkable', () => {
        const parsed = parseEmbedMessage('{"embeds":[{"title":5,"fields":[{"name":"n"},3],"author":{"url":"x"}}]}')
        expect(parsed).toEqual({ok: true, value: {embeds: [{fields: [{name: 'n', value: ''}]}]}})
    })

    it('distinguishes text that is no JSON from JSON of another shape', () => {
        expect(parseEmbedMessage('{')).toMatchObject({ok: false, reason: 'syntax'})
        expect(parseEmbedMessage('42')).toMatchObject({ok: false, reason: 'shape'})
        expect(parseEmbedMessage('{"content":3}')).toMatchObject({ok: false, reason: 'shape'})
    })
})

describe('parseComponents', () => {
    it('reads a list or a message, and fills in what a component must hold', () => {
        const parsed = parseComponents('{"flags":32768,"components":[{"type":17,"components":[{"type":10},{"type":99}]}]}')
        expect(parsed).toEqual({ok: true, value: [{type: ComponentType.CONTAINER, components: [{type: ComponentType.TEXT_DISPLAY, content: ''}]}]})
    })

    it('refuses a top-level entry that is no component, and a section without accessory', () => {
        expect(parseComponents('[{"type":10,"content":"a"},{"type":99}]')).toMatchObject({ok: false, reason: 'shape', message: 'components.1'})
        expect(parseComponents('[{"type":9,"components":[]}]')).toMatchObject({ok: false, reason: 'shape'})
    })
})

describe('normalizeComponent', () => {
    it('gives every value of a button its kind or leaves it out', () => {
        const parsed = parseComponents('[{"type":1,"components":[{"type":2,"style":9,"label":5,"url":"https://a.example","emoji":"x","extra":1},{"type":10,"content":"no button"}]}]')
        expect(parsed).toEqual({ok: true, value: [{type: ComponentType.ACTION_ROW, components: [{type: ComponentType.BUTTON, style: 5, url: 'https://a.example'}]}]})
        expect(componentMessageIssues((parsed as {value: TopLevelComponent[]}).value)).toContainEqual({path: ['components', 0, 'components', 0, 'label'], kind: 'required'})
    })

    it('keeps only texts in a section, and values of their kind elsewhere', () => {
        const parsed = parseComponents(JSON.stringify([
            {type: 9, components: [{type: 10, content: 'a'}, {type: 2, style: 1, label: 'x', custom_id: 'y'}], accessory: {type: 11, media: {url: 'https://a.example/x.png'}, description: 3}},
            {type: 17, accent_color: 'red', spoiler: 'yes', components: [{type: 14, spacing: 7, divider: false}]},
        ]))
        expect(parsed).toEqual({ok: true, value: [
            {type: ComponentType.SECTION, components: [{type: ComponentType.TEXT_DISPLAY, content: 'a'}], accessory: {type: ComponentType.THUMBNAIL, media: {url: 'https://a.example/x.png'}}},
            {type: ComponentType.CONTAINER, components: [{type: ComponentType.SEPARATOR, divider: false}]},
        ]})
    })
})

describe('toJson', () => {
    it('indents by two spaces', () => {
        expect(toJson({a: 1})).toBe('{\n  "a": 1\n}')
    })
})
