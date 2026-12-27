/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {type ProcessCache, processCache} from '../util/processCache'
import type {DiscordEmoji} from './types'

/** A unicode emoji with its name and search words in one language. */
export interface UnicodeEmoji {
    unicode: string
    label: string
    tags: string[]
    group: number
}

/** A group of unicode emoji, named in the language they were loaded in. */
export interface EmojiGroup {
    id: number
    key: string
    label: string
    emoji: UnicodeEmoji[]
}

interface CompactEntry {
    unicode: string
    label: string
    tags?: string[]
    group?: number
    order?: number
}

interface Messages {
    groups: {key: string, message: string, order: number}[]
}

const SOURCES: Record<string, () => Promise<[CompactEntry[], Messages]>> = {
    de: () => Promise.all([
        import('emojibase-data/de/compact.json').then(module => module.default as CompactEntry[]),
        import('emojibase-data/de/messages.json').then(module => module.default as Messages),
    ]),
    en: () => Promise.all([
        import('emojibase-data/en/compact.json').then(module => module.default as CompactEntry[]),
        import('emojibase-data/en/messages.json').then(module => module.default as Messages),
    ]),
}

/** The group of skin tone and hair parts, which are no emoji of their own. */
const COMPONENT_GROUP = 2

const loaded: ProcessCache<string, Promise<EmojiGroup[]>> = processCache((key: string) => {
    const groups = SOURCES[key]!().then(([entries, messages]) => groupEntries(entries, messages))
    groups.catch(() => loaded.forget(key))
    return groups
})

/**
 * The unicode emoji in Discord's order, grouped and named in the given language, or in English where
 * the kit has no names in it. The data is fetched the first time a language is asked for, so a page
 * without a picker never loads it; a fetch that failed is tried again the next time.
 */
export function loadUnicodeEmoji(locale: string): Promise<EmojiGroup[]> {
    const language = locale.split('-')[0]!.toLowerCase()
    const key = SOURCES[language] ? language : 'en'
    return loaded.get(key)
}

function groupEntries(entries: CompactEntry[], messages: Messages): EmojiGroup[] {
    const groups = messages.groups
        .filter(group => group.order !== COMPONENT_GROUP)
        .map(group => ({id: group.order, key: group.key, label: group.message, emoji: [] as UnicodeEmoji[]}))
    const byId = new Map(groups.map(group => [group.id, group]))
    for (const entry of [...entries].sort((left, right) => (left.order ?? 0) - (right.order ?? 0))) {
        if (entry.group === undefined) continue
        byId.get(entry.group)?.emoji.push({unicode: entry.unicode, label: entry.label, tags: entry.tags ?? [], group: entry.group})
    }
    return groups.filter(group => group.emoji.length > 0)
}

/** Whether a picked emoji is a guild's own, held by its id, rather than a unicode one. */
export function isCustomEmoji(value: string): boolean {
    return /^\d+$/.test(value)
}

/** The address of a custom emoji's picture on Discord's CDN. */
export function customEmojiUrl(emoji: Pick<DiscordEmoji, 'id' | 'animated'>, size = 48): string {
    return `https://cdn.discordapp.com/emojis/${emoji.id}.${emoji.animated ? 'gif' : 'webp'}?size=${size}`
}

/** Whether an emoji matches every word of a search, by its name or its search words. */
export function matchesEmoji(emoji: {label: string, tags?: string[]}, query: string): boolean {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const haystack = [emoji.label, ...(emoji.tags ?? [])].join(' ').toLowerCase()
    return words.every(word => haystack.includes(word))
}
