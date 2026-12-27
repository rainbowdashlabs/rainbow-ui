/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {ButtonStyle, ComponentType, type ActionRowComponent, type TopLevelComponent} from './types'
import {componentMessageIssues, countComponents, embedCharacters, embedMessageIssues, issueWithin, type DiscordIssue} from './validate'

const text = (content: string) => ({type: ComponentType.TEXT_DISPLAY, content}) as const

describe('embedMessageIssues', () => {
    it('counts the characters Discord counts and marks the block that breaks a limit', () => {
        const embed = {title: 'a'.repeat(257), description: 'b', fields: [{name: 'n', value: 'v'}], footer: {text: 'f'}, author: {name: 'au'}}
        expect(embedCharacters(embed)).toBe(257 + 1 + 1 + 1 + 1 + 2)
        expect(embedMessageIssues({embeds: [embed]})).toContainEqual({path: ['embeds', 0, 'title'], kind: 'tooLong', actual: 257, limit: 256})
    })

    it('marks too many embeds, too many characters across them and too long content', () => {
        const issues = embedMessageIssues({content: 'x'.repeat(2001), embeds: Array.from({length: 11}, () => ({description: 'd'.repeat(600)}))})
        expect(issues.map(issue => issue.path.join('.') + ':' + issue.kind)).toEqual(expect.arrayContaining(['content:tooLong', 'embeds:tooMany', 'embeds:tooLong']))
    })

    it('finds nothing wrong with a small message', () => {
        expect(embedMessageIssues({content: 'hi', embeds: [{title: 'ok'}]})).toEqual([])
    })
})

describe('componentMessageIssues', () => {
    const row = (url: string): ActionRowComponent => ({type: ComponentType.ACTION_ROW, components: [{type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: 'Go', url}]})

    it('counts nested components and the reserved ones against the limit', () => {
        const container: TopLevelComponent = {type: ComponentType.CONTAINER, components: [text('a'), row('https://a.example')]}
        expect(countComponents([container])).toBe(4)
        const many = Array.from({length: 13}, () => container)
        expect(componentMessageIssues(many)).toContainEqual({path: ['components'], kind: 'tooMany', actual: 52, limit: 40})
        expect(componentMessageIssues(Array.from({length: 9}, () => container), undefined, 5)).toContainEqual(expect.objectContaining({kind: 'tooMany', actual: 41}))
    })

    it('marks kinds the app leaves out, and nesting Discord refuses', () => {
        const issues = componentMessageIssues([
            {type: ComponentType.FILE, file: {url: 'attachment://a.png'}},
            {type: ComponentType.ACTION_ROW, components: [{type: ComponentType.BUTTON, style: ButtonStyle.PRIMARY, label: 'Do', custom_id: 'x'}]},
        ], ['textDisplay', 'actionRow', 'linkButton'])
        expect(issues).toContainEqual({path: ['components', 0], kind: 'notAllowed'})
        expect(issues).toContainEqual({path: ['components', 1, 'components', 0], kind: 'notAllowed'})
    })

    it('marks link buttons without a web address and buttons without a label', () => {
        const issues = componentMessageIssues([row('javascript:alert(1)'), {type: ComponentType.ACTION_ROW, components: [{type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: ' ', url: 'https://a.example'}]}])
        expect(issues).toContainEqual({path: ['components', 0, 'components', 0, 'url'], kind: 'invalid'})
        expect(issues).toContainEqual({path: ['components', 1, 'components', 0, 'label'], kind: 'required'})
    })

    it('limits a section to three texts and a row to five buttons', () => {
        const issues = componentMessageIssues([
            {type: ComponentType.SECTION, components: [text('a'), text('b'), text('c'), text('d')], accessory: {type: ComponentType.THUMBNAIL, media: {url: 'https://a.example/x.png'}}},
            {type: ComponentType.ACTION_ROW, components: Array.from({length: 6}, () => ({type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: 'x', url: 'https://a.example'}))},
        ])
        expect(issues).toContainEqual({path: ['components', 0, 'components'], kind: 'tooMany', actual: 4, limit: 3})
        expect(issues).toContainEqual({path: ['components', 1, 'components'], kind: 'tooMany', actual: 6, limit: 5})
    })

    it('marks an empty message and empty texts', () => {
        expect(componentMessageIssues([])).toContainEqual({path: ['components'], kind: 'required'})
        expect(componentMessageIssues([text('  ')])).toContainEqual({path: ['components', 0, 'content'], kind: 'required'})
    })
})

describe('embed addresses and blocks', () => {
    it('requires the address of a picture and the text of author and footer, and refuses odd addresses', () => {
        const issues = embedMessageIssues({embeds: [{
            title: 'T', url: 'ftp://x', image: {url: ''}, thumbnail: {url: 'attachment://a.png'},
            author: {name: ' ', icon_url: 'javascript:x'}, footer: {text: '', icon_url: 'https://a.example/i.png'},
        }]})
        expect(issues).toEqual(expect.arrayContaining([
            {path: ['embeds', 0, 'url'], kind: 'invalid'},
            {path: ['embeds', 0, 'image', 'url'], kind: 'required'},
            {path: ['embeds', 0, 'author', 'name'], kind: 'required'},
            {path: ['embeds', 0, 'author', 'icon_url'], kind: 'invalid'},
            {path: ['embeds', 0, 'footer', 'text'], kind: 'required'},
        ]))
        expect(issues.filter(issue => issue.path.includes('thumbnail') || issue.path.includes('footer') && issue.path.includes('icon_url'))).toEqual([])
    })

    it('marks blocks the app does not allow and content where it takes none', () => {
        const issues = embedMessageIssues({content: 'hi', embeds: [{title: 'T', image: {url: 'https://a.example/x.png'}}]}, {allowed: ['title'], withoutContent: true})
        expect(issues).toEqual([{path: ['content'], kind: 'notAllowed'}, {path: ['embeds', 0, 'image'], kind: 'notAllowed'}])
    })

    it('refuses a file that is no attachment of the message', () => {
        expect(componentMessageIssues([{type: ComponentType.FILE, file: {url: 'attachment://'}}])).toContainEqual({path: ['components', 0, 'file', 'url'], kind: 'invalid'})
        expect(componentMessageIssues([{type: ComponentType.FILE, file: {url: 'attachment://a.pdf'}}])).toEqual([])
    })
})

describe('issueWithin', () => {
    it('places an issue at its path and every path above it', () => {
        const issue: DiscordIssue = {path: ['components', 1, 'url'], kind: 'required'}
        expect(issueWithin(issue, ['components'])).toBe(true)
        expect(issueWithin(issue, ['components', 1])).toBe(true)
        expect(issueWithin(issue, ['components', 0])).toBe(false)
    })
})
