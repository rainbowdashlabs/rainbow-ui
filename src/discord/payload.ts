/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {
    ButtonStyle,
    ComponentType,
    type AnyComponent,
    type ButtonComponent,
    type ContentComponent,
    type Embed,
    type SectionComponent,
    type TextDisplayComponent,
    type TopLevelComponent,
} from './types'

/** A message of content and embeds, what an embed editor edits. */
export interface EmbedMessage {
    content?: string
    embeds: Embed[]
}

/** What reading a JSON text gave: the value, or why there is none. */
export type ParseResult<T> = {ok: true, value: T} | {ok: false, reason: 'syntax' | 'shape', message: string}

function isObject(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === 'object' && !Array.isArray(value)
}

function parse(text: string): ParseResult<unknown> {
    try {
        return {ok: true, value: JSON.parse(text)}
    } catch (failure) {
        return {ok: false, reason: 'syntax', message: failure instanceof Error ? failure.message : String(failure)}
    }
}

/** The message inside what builders such as Discohook export: `{messages: [{data: {...}}]}`. */
function unwrapBuilder(value: unknown): unknown {
    if (isObject(value) && Array.isArray(value.messages) && isObject(value.messages[0]) && isObject(value.messages[0].data)) {
        return value.messages[0].data
    }
    return value
}

function looksLikeEmbed(value: unknown): value is Record<string, unknown> {
    return isObject(value) && ['title', 'description', 'fields', 'author', 'footer', 'image', 'thumbnail', 'color', 'url', 'timestamp']
        .some(key => key in value)
}

/**
 * An embed with its texts as texts, its fields as a list of fields and its colour as a number, so an
 * editor can walk it without checking. What is of the wrong kind is left out.
 */
export function normalizeEmbed(value: Record<string, unknown>): Embed {
    const embed: Embed = {}
    for (const key of ['title', 'description', 'url', 'timestamp'] as const) {
        if (typeof value[key] === 'string') embed[key] = value[key]
    }
    if (typeof value.color === 'number') embed.color = value.color
    if (isObject(value.author) && typeof value.author.name === 'string') {
        embed.author = {name: value.author.name, ...(typeof value.author.url === 'string' ? {url: value.author.url} : {}), ...(typeof value.author.icon_url === 'string' ? {icon_url: value.author.icon_url} : {})}
    }
    if (isObject(value.footer) && typeof value.footer.text === 'string') {
        embed.footer = {text: value.footer.text, ...(typeof value.footer.icon_url === 'string' ? {icon_url: value.footer.icon_url} : {})}
    }
    if (isObject(value.image) && typeof value.image.url === 'string') embed.image = {url: value.image.url}
    if (isObject(value.thumbnail) && typeof value.thumbnail.url === 'string') embed.thumbnail = {url: value.thumbnail.url}
    if (Array.isArray(value.fields)) {
        embed.fields = value.fields.filter(isObject).map(field => ({
            name: text(field.name),
            value: text(field.value),
            ...(field.inline === true ? {inline: true} : {}),
        }))
    }
    return embed
}

/**
 * Reads a message of embeds from JSON as builders and Discord's API write it: a message with
 * `content` and `embeds`, a builder export around one, a list of embeds, or a single embed.
 */
export function parseEmbedMessage(text: string): ParseResult<EmbedMessage> {
    const parsed = parse(text)
    if (!parsed.ok) return parsed
    const value = unwrapBuilder(parsed.value)
    if (Array.isArray(value) && value.every(looksLikeEmbed)) return {ok: true, value: {embeds: value.map(normalizeEmbed)}}
    if (isObject(value) && ('embeds' in value || 'content' in value)) {
        const embeds = value.embeds ?? []
        const content = value.content ?? undefined
        if (!Array.isArray(embeds) || !embeds.every(isObject)) return {ok: false, reason: 'shape', message: 'embeds'}
        if (content !== undefined && content !== null && typeof content !== 'string') return {ok: false, reason: 'shape', message: 'content'}
        return {ok: true, value: {...(typeof content === 'string' ? {content} : {}), embeds: embeds.map(normalizeEmbed)}}
    }
    if (looksLikeEmbed(value)) return {ok: true, value: {embeds: [normalizeEmbed(value)]}}
    return {ok: false, reason: 'shape', message: 'message'}
}

/**
 * Reads the components of a Components V2 message from JSON: a list of top-level components, a
 * message holding them as `components`, or a builder export around one.
 */
export function parseComponents(text: string): ParseResult<TopLevelComponent[]> {
    const parsed = parse(text)
    if (!parsed.ok) return parsed
    const value = unwrapBuilder(parsed.value)
    const list = Array.isArray(value) ? value : isObject(value) && Array.isArray(value.components) ? value.components : null
    if (!list) return {ok: false, reason: 'shape', message: 'components'}
    const components = list.map(normalizeComponent)
    const broken = components.findIndex(component => component === null)
    if (broken !== -1) return {ok: false, reason: 'shape', message: `components.${broken}`}
    return {ok: true, value: components as TopLevelComponent[]}
}

const KNOWN_TYPES: ReadonlySet<number> = new Set<number>(Object.values(ComponentType))
const BUTTON_STYLES: ReadonlySet<number> = new Set<number>(Object.values(ButtonStyle))

function text(value: unknown): string {
    return typeof value === 'string' ? value : ''
}

function media(value: unknown): {url: string} {
    return {url: isObject(value) ? text(value.url) : ''}
}

function list(value: unknown): unknown[] {
    return Array.isArray(value) ? value : []
}

/** The entries of an object that hold a value of the wanted kind, the rest left out. */
function optional(value: Record<string, unknown>, kind: 'string' | 'number' | 'boolean', ...keys: string[]): Record<string, unknown> {
    return Object.fromEntries(keys.filter(key => typeof value[key] === kind).map(key => [key, value[key]]))
}

function button(value: Record<string, unknown>): ButtonComponent {
    const style = typeof value.style === 'number' && BUTTON_STYLES.has(value.style)
        ? value.style as ButtonComponent['style']
        : typeof value.url === 'string' ? ButtonStyle.LINK : ButtonStyle.SECONDARY
    const emoji = isObject(value.emoji) ? {...optional(value.emoji, 'string', 'id', 'name'), ...optional(value.emoji, 'boolean', 'animated')} : null
    return {
        type: ComponentType.BUTTON,
        style,
        ...optional(value, 'string', 'label', 'url', 'custom_id'),
        ...optional(value, 'boolean', 'disabled'),
        ...(emoji && (emoji.id || emoji.name) ? {emoji} : {}),
    }
}

function childrenOf(entries: unknown): AnyComponent[] {
    return list(entries).map(normalizeComponent).filter((child): child is AnyComponent => child !== null)
}

/**
 * A component as the kit's types describe it, so that a renderer or editor can walk it without
 * checking; null for what is no component at all, or one of a type the kit does not know.
 *
 * <p>Every value is of its kind or left out, and keys the kit does not know are dropped. Children
 * that are no components are left out, and so are those of a section that are no text and those of
 * a row that are no button, since Discord takes nothing else there; components placed where Discord
 * does not nest them otherwise stay, for the checks to mark.
 */
export function normalizeComponent(value: unknown): AnyComponent | null {
    if (!isObject(value) || typeof value.type !== 'number' || !KNOWN_TYPES.has(value.type)) return null
    const spoiler = optional(value, 'boolean', 'spoiler')
    switch (value.type) {
        case ComponentType.CONTAINER: return {
            type: ComponentType.CONTAINER,
            components: childrenOf(value.components) as ContentComponent[],
            ...optional(value, 'number', 'accent_color'),
            ...spoiler,
        }
        case ComponentType.ACTION_ROW: return {
            type: ComponentType.ACTION_ROW,
            components: childrenOf(value.components).filter((child): child is ButtonComponent => child.type === ComponentType.BUTTON),
        }
        case ComponentType.SECTION: {
            const accessory = normalizeComponent(value.accessory)
            if (!accessory) return null
            return {
                type: ComponentType.SECTION,
                components: childrenOf(value.components).filter((child): child is TextDisplayComponent => child.type === ComponentType.TEXT_DISPLAY),
                accessory: accessory as SectionComponent['accessory'],
            }
        }
        case ComponentType.TEXT_DISPLAY: return {type: ComponentType.TEXT_DISPLAY, content: text(value.content)}
        case ComponentType.THUMBNAIL: return {type: ComponentType.THUMBNAIL, media: media(value.media), ...optional(value, 'string', 'description'), ...spoiler}
        case ComponentType.FILE: return {type: ComponentType.FILE, file: media(value.file), ...spoiler}
        case ComponentType.MEDIA_GALLERY: return {
            type: ComponentType.MEDIA_GALLERY,
            items: list(value.items).filter(isObject).map(item => ({
                media: media(item.media),
                ...optional(item, 'string', 'description'),
                ...optional(item, 'boolean', 'spoiler'),
            })),
        }
        case ComponentType.SEPARATOR: return {
            type: ComponentType.SEPARATOR,
            ...optional(value, 'boolean', 'divider'),
            ...(value.spacing === 1 || value.spacing === 2 ? {spacing: value.spacing} : {}),
        }
        case ComponentType.BUTTON: return button(value)
        default: return null
    }
}

/** JSON as the editors show it: indented by two spaces. */
export function toJson(value: unknown): string {
    return JSON.stringify(value, null, 2)
}
