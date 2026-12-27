/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {DISCORD_LIMITS} from './limits'
import {EMBED_BLOCKS, hasBlock, type EmbedBlock} from './embedBlocks'
import {ButtonStyle, ComponentType, type AnyComponent, type Embed, type TopLevelComponent} from './types'

/**
 * Something Discord would refuse, at the place that causes it. `path` leads from the message to that
 * place as keys and indexes, such as `embeds.0.fields.2.value` or `components.1.components.0`.
 */
export interface DiscordIssue {
    path: (string | number)[]
    /** `invalid` marks a value that is there but of a form Discord refuses, such as an address. */
    kind: 'tooLong' | 'tooMany' | 'tooFew' | 'notAllowed' | 'required' | 'invalid'
    /** What there is, where it is a count or a length. */
    actual?: number
    /** What Discord allows. */
    limit?: number
}

/** The kinds of Components V2 block an editor can offer, and an app can restrict. */
export type ComponentKind =
    | 'container' | 'textDisplay' | 'section' | 'thumbnail' | 'mediaGallery' | 'separator' | 'actionRow'
    | 'linkButton' | 'button' | 'file'

/** Every kind, the default where an app restricts nothing. */
export const ALL_COMPONENT_KINDS: readonly ComponentKind[] = [
    'container', 'textDisplay', 'section', 'thumbnail', 'mediaGallery', 'separator', 'actionRow', 'linkButton', 'button', 'file',
]

/** The kind of a component, telling link buttons from those that call back to a bot. */
export function kindOf(component: AnyComponent): ComponentKind {
    switch (component.type) {
        case ComponentType.CONTAINER: return 'container'
        case ComponentType.TEXT_DISPLAY: return 'textDisplay'
        case ComponentType.SECTION: return 'section'
        case ComponentType.THUMBNAIL: return 'thumbnail'
        case ComponentType.MEDIA_GALLERY: return 'mediaGallery'
        case ComponentType.SEPARATOR: return 'separator'
        case ComponentType.ACTION_ROW: return 'actionRow'
        case ComponentType.FILE: return 'file'
        case ComponentType.BUTTON: return component.style === ButtonStyle.LINK ? 'linkButton' : 'button'
    }
}

/** Characters as Discord counts them: by UTF-16 code unit, as JavaScript does. */
function length(text: string | undefined | null): number {
    return text?.length ?? 0
}

function tooLong(issues: DiscordIssue[], path: (string | number)[], text: string | undefined | null, limit: number) {
    const actual = length(text)
    if (actual > limit) issues.push({path, kind: 'tooLong', actual, limit})
}

/** The characters of one embed that count towards the 6000 of a message. */
export function embedCharacters(embed: Embed): number {
    return length(embed.title) + length(embed.description) + length(embed.footer?.text) + length(embed.author?.name)
        + (embed.fields ?? []).reduce((sum, field) => sum + length(field.name) + length(field.value), 0)
}

/** What an app allows in a message of embeds. */
export interface EmbedRestrictions {
    /** The blocks an embed may hold; every block when left out. */
    allowed?: readonly EmbedBlock[]
    /** Whether the message holds no content beside its embeds. */
    withoutContent?: boolean
}

/** Marks an address that is missing where `required`, or that Discord would not load. */
function addressIssue(issues: DiscordIssue[], path: (string | number)[], url: string | undefined, required: boolean, attachments: boolean) {
    if (!url?.trim()) {
        if (required) issues.push({path, kind: 'required'})
        return
    }
    if (!isWebAddress(url) && !(attachments && isAttachment(url))) issues.push({path, kind: 'invalid'})
}

/** Everything about a message of content and embeds that Discord would refuse, or the app does not allow. */
export function embedMessageIssues(message: {content?: string, embeds: readonly Embed[]}, restrictions: EmbedRestrictions = {}): DiscordIssue[] {
    const issues: DiscordIssue[] = []
    tooLong(issues, ['content'], message.content, DISCORD_LIMITS.content)
    if (restrictions.withoutContent && message.content) issues.push({path: ['content'], kind: 'notAllowed'})
    if (message.embeds.length > DISCORD_LIMITS.embeds) {
        issues.push({path: ['embeds'], kind: 'tooMany', actual: message.embeds.length, limit: DISCORD_LIMITS.embeds})
    }
    const total = message.embeds.reduce((sum, embed) => sum + embedCharacters(embed), 0)
    if (total > DISCORD_LIMITS.embedTotal) issues.push({path: ['embeds'], kind: 'tooLong', actual: total, limit: DISCORD_LIMITS.embedTotal})
    message.embeds.forEach((embed, index) => {
        const at = ['embeds', index]
        if (restrictions.allowed) {
            for (const block of EMBED_BLOCKS) {
                if (hasBlock(embed, block) && !restrictions.allowed.includes(block)) issues.push({path: [...at, block], kind: 'notAllowed'})
            }
        }
        if (embed.author && !embed.author.name.trim()) issues.push({path: [...at, 'author', 'name'], kind: 'required'})
        if (embed.footer && !embed.footer.text.trim()) issues.push({path: [...at, 'footer', 'text'], kind: 'required'})
        addressIssue(issues, [...at, 'url'], embed.url, false, false)
        addressIssue(issues, [...at, 'author', 'url'], embed.author?.url, false, false)
        addressIssue(issues, [...at, 'author', 'icon_url'], embed.author?.icon_url, false, true)
        addressIssue(issues, [...at, 'footer', 'icon_url'], embed.footer?.icon_url, false, true)
        if (embed.image) addressIssue(issues, [...at, 'image', 'url'], embed.image.url, true, true)
        if (embed.thumbnail) addressIssue(issues, [...at, 'thumbnail', 'url'], embed.thumbnail.url, true, true)
        tooLong(issues, [...at, 'title'], embed.title, DISCORD_LIMITS.embedTitle)
        tooLong(issues, [...at, 'description'], embed.description, DISCORD_LIMITS.embedDescription)
        tooLong(issues, [...at, 'author', 'name'], embed.author?.name, DISCORD_LIMITS.authorName)
        tooLong(issues, [...at, 'footer', 'text'], embed.footer?.text, DISCORD_LIMITS.footerText)
        const fields = embed.fields ?? []
        if (fields.length > DISCORD_LIMITS.embedFields) {
            issues.push({path: [...at, 'fields'], kind: 'tooMany', actual: fields.length, limit: DISCORD_LIMITS.embedFields})
        }
        fields.forEach((field, fieldIndex) => {
            const fieldAt = [...at, 'fields', fieldIndex]
            if (!field.name.trim()) issues.push({path: [...fieldAt, 'name'], kind: 'required'})
            if (!field.value.trim()) issues.push({path: [...fieldAt, 'value'], kind: 'required'})
            tooLong(issues, [...fieldAt, 'name'], field.name, DISCORD_LIMITS.fieldName)
            tooLong(issues, [...fieldAt, 'value'], field.value, DISCORD_LIMITS.fieldValue)
        })
        if (!embedCharacters(embed) && !embed.image?.url && !embed.thumbnail?.url) issues.push({path: at, kind: 'required'})
    })
    return issues
}

/** What each kind of component may hold, as Discord nests them. */
export const CHILD_KINDS: Partial<Record<ComponentKind | 'message', readonly ComponentKind[]>> = {
    message: ['container', 'textDisplay', 'section', 'mediaGallery', 'separator', 'actionRow', 'file'],
    container: ['textDisplay', 'section', 'mediaGallery', 'separator', 'actionRow', 'file'],
    section: ['textDisplay'],
    actionRow: ['linkButton', 'button'],
}

/** The kinds a section's accessory can be. */
export const ACCESSORY_KINDS: readonly ComponentKind[] = ['thumbnail', 'linkButton', 'button']

/** Every component of a message, nested ones included, as Discord counts them. */
export function countComponents(components: readonly AnyComponent[]): number {
    return components.reduce((sum, component) => sum + 1 + countComponents(childrenOf(component)), 0)
}

function childrenOf(component: AnyComponent): AnyComponent[] {
    switch (component.type) {
        case ComponentType.CONTAINER: return component.components
        case ComponentType.ACTION_ROW: return component.components
        case ComponentType.SECTION: return [...component.components, component.accessory]
        default: return []
    }
}

/** The characters of every text display of a message. */
export function componentCharacters(components: readonly AnyComponent[]): number {
    return components.reduce((sum, component) => sum
        + (component.type === ComponentType.TEXT_DISPLAY ? length(component.content) : 0)
        + componentCharacters(childrenOf(component)), 0)
}

/**
 * Everything about a Components V2 message that Discord would refuse, or that the app does not
 * allow: counts, lengths, nesting, and kinds left out of `allowed`.
 *
 * @param reserved components the app adds to every message itself, such as a row of its own buttons
 */
export function componentMessageIssues(
    components: readonly TopLevelComponent[],
    allowed: readonly ComponentKind[] = ALL_COMPONENT_KINDS,
    reserved = 0,
): DiscordIssue[] {
    const issues: DiscordIssue[] = []
    const count = countComponents(components) + reserved
    if (count > DISCORD_LIMITS.components) issues.push({path: ['components'], kind: 'tooMany', actual: count, limit: DISCORD_LIMITS.components})
    const characters = componentCharacters(components)
    if (characters > DISCORD_LIMITS.componentText) {
        issues.push({path: ['components'], kind: 'tooLong', actual: characters, limit: DISCORD_LIMITS.componentText})
    }
    if (!components.length) issues.push({path: ['components'], kind: 'required'})
    components.forEach((component, index) => checkComponent(component, ['components', index], 'message', allowed, issues))
    return issues
}

function checkComponent(component: AnyComponent, path: (string | number)[], parent: ComponentKind | 'message', allowed: readonly ComponentKind[], issues: DiscordIssue[]) {
    const kind = kindOf(component)
    if (!allowed.includes(kind) || !(CHILD_KINDS[parent] ?? []).includes(kind)) issues.push({path, kind: 'notAllowed'})
    switch (component.type) {
        case ComponentType.CONTAINER:
            if (!component.components.length) issues.push({path: [...path, 'components'], kind: 'required'})
            component.components.forEach((child, index) => checkComponent(child, [...path, 'components', index], 'container', allowed, issues))
            break
        case ComponentType.SECTION:
            if (component.components.length < 1) issues.push({path: [...path, 'components'], kind: 'tooFew', actual: 0, limit: 1})
            if (component.components.length > DISCORD_LIMITS.sectionTexts) {
                issues.push({path: [...path, 'components'], kind: 'tooMany', actual: component.components.length, limit: DISCORD_LIMITS.sectionTexts})
            }
            component.components.forEach((child, index) => checkComponent(child, [...path, 'components', index], 'section', allowed, issues))
            checkAccessory(component.accessory, [...path, 'accessory'], allowed, issues)
            break
        case ComponentType.TEXT_DISPLAY:
            if (!component.content.trim()) issues.push({path: [...path, 'content'], kind: 'required'})
            break
        case ComponentType.MEDIA_GALLERY:
            if (!component.items.length) issues.push({path: [...path, 'items'], kind: 'tooFew', actual: 0, limit: 1})
            if (component.items.length > DISCORD_LIMITS.galleryItems) {
                issues.push({path: [...path, 'items'], kind: 'tooMany', actual: component.items.length, limit: DISCORD_LIMITS.galleryItems})
            }
            component.items.forEach((item, index) => {
                addressIssue(issues, [...path, 'items', index, 'media', 'url'], item.media.url, true, true)
                tooLong(issues, [...path, 'items', index, 'description'], item.description, DISCORD_LIMITS.mediaDescription)
            })
            break
        case ComponentType.ACTION_ROW:
            if (!component.components.length) issues.push({path: [...path, 'components'], kind: 'tooFew', actual: 0, limit: 1})
            if (component.components.length > DISCORD_LIMITS.rowButtons) {
                issues.push({path: [...path, 'components'], kind: 'tooMany', actual: component.components.length, limit: DISCORD_LIMITS.rowButtons})
            }
            component.components.forEach((child, index) => checkComponent(child, [...path, 'components', index], 'actionRow', allowed, issues))
            break
        case ComponentType.BUTTON:
            checkButton(component, path, issues)
            break
        case ComponentType.THUMBNAIL:
            addressIssue(issues, [...path, 'media', 'url'], component.media.url, true, true)
            tooLong(issues, [...path, 'description'], component.description, DISCORD_LIMITS.mediaDescription)
            break
        case ComponentType.FILE:
            if (!component.file.url.trim()) issues.push({path: [...path, 'file', 'url'], kind: 'required'})
            else if (!isAttachment(component.file.url)) issues.push({path: [...path, 'file', 'url'], kind: 'invalid'})
            break
        case ComponentType.SEPARATOR:
            break
    }
}

function checkAccessory(component: AnyComponent, path: (string | number)[], allowed: readonly ComponentKind[], issues: DiscordIssue[]) {
    const kind = kindOf(component)
    if (!allowed.includes(kind) || !ACCESSORY_KINDS.includes(kind)) issues.push({path, kind: 'notAllowed'})
    if (component.type === ComponentType.THUMBNAIL) {
        addressIssue(issues, [...path, 'media', 'url'], component.media.url, true, true)
        tooLong(issues, [...path, 'description'], component.description, DISCORD_LIMITS.mediaDescription)
    }
    if (component.type === ComponentType.BUTTON) checkButton(component, path, issues)
}

function checkButton(button: Extract<AnyComponent, {type: typeof ComponentType.BUTTON}>, path: (string | number)[], issues: DiscordIssue[]) {
    if (!button.label?.trim() && !button.emoji) issues.push({path: [...path, 'label'], kind: 'required'})
    tooLong(issues, [...path, 'label'], button.label, DISCORD_LIMITS.buttonLabel)
    if (button.style === ButtonStyle.LINK) addressIssue(issues, [...path, 'url'], button.url, true, false)
    if (button.style !== ButtonStyle.LINK && !button.custom_id) issues.push({path: [...path, 'custom_id'], kind: 'required'})
}

/** Whether an address refers to a file attached to the message: `attachment://` and a file name. */
export function isAttachment(url: string | undefined | null): boolean {
    return !!url && /^attachment:\/\/[^\s/]+$/.test(url.trim())
}

/** Whether an address is one Discord opens: http or https. */
export function isWebAddress(url: string | undefined | null): boolean {
    return !!url && /^https?:\/\/\S+$/i.test(url.trim())
}

/** Whether an issue sits at `path` or anywhere below it. */
export function issueWithin(issue: DiscordIssue, path: readonly (string | number)[]): boolean {
    return path.every((key, index) => issue.path[index] === key)
}
