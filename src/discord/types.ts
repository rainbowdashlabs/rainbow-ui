/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** The kinds of channel the kit draws, each with Discord's own icon. */
export type ChannelKind = 'TEXT' | 'NEWS' | 'FORUM' | 'THREAD' | 'VOICE' | 'STAGE' | 'CATEGORY'

/** A channel of a guild, as an app hands it to the pickers. */
export interface DiscordChannel {
    id: string
    name: string
    kind: ChannelKind
    /** The category or channel it sits under. */
    parent?: string | null
    /**
     * Whether it can be picked. Left out, every channel can and a category cannot; set it to false
     * for a channel that is only there to hold threads.
     */
    selectable?: boolean
}

/** A role of a guild. */
export interface DiscordRole {
    id: string
    name: string
    /** The role colour as Discord stores it, a number; 0 for none. */
    color: number
    /** Higher stands above. */
    position: number
    /** Held by an integration and never assignable by hand. */
    managed?: boolean
}

/** A guild a reader can switch to. */
export interface DiscordGuild {
    id: string
    name: string
    iconUrl?: string | null
    /** What the reader may do there, shown beside the name, such as "Owner". */
    accessLabel?: string | null
}

/** A member or user, for mentions and message frames. */
export interface DiscordUser {
    id: string
    name: string
    avatarUrl?: string | null
    bot?: boolean
    /** The colour of their highest coloured role, as a number. */
    color?: number
}

/** A custom emoji of a guild. */
export interface DiscordEmoji {
    id: string
    name: string
    animated?: boolean
}

/** What mentions in a text refer to, so they can be drawn by name. */
export interface MentionContext {
    channels?: readonly DiscordChannel[]
    roles?: readonly DiscordRole[]
    users?: readonly DiscordUser[]
}

/** An embed as Discord's API defines it. */
export interface Embed {
    title?: string
    description?: string
    url?: string
    /** Bar colour as a number. */
    color?: number
    /** ISO 8601. */
    timestamp?: string
    footer?: {text: string, icon_url?: string}
    image?: {url: string}
    thumbnail?: {url: string}
    author?: {name: string, url?: string, icon_url?: string}
    fields?: EmbedField[]
}

export interface EmbedField {
    name: string
    value: string
    inline?: boolean
}

/** The type numbers of Discord's message components. */
export const ComponentType = {
    ACTION_ROW: 1,
    BUTTON: 2,
    SECTION: 9,
    TEXT_DISPLAY: 10,
    THUMBNAIL: 11,
    MEDIA_GALLERY: 12,
    FILE: 13,
    SEPARATOR: 14,
    CONTAINER: 17,
} as const

/** The styles of a button; only `LINK` opens an address, the rest send an interaction to the bot. */
export const ButtonStyle = {
    PRIMARY: 1,
    SECONDARY: 2,
    SUCCESS: 3,
    DANGER: 4,
    LINK: 5,
} as const

export interface UnfurledMedia {
    url: string
}

export interface ButtonComponent {
    type: typeof ComponentType.BUTTON
    style: (typeof ButtonStyle)[keyof typeof ButtonStyle]
    label?: string
    url?: string
    custom_id?: string
    emoji?: {id?: string, name?: string, animated?: boolean}
    disabled?: boolean
}

export interface ActionRowComponent {
    type: typeof ComponentType.ACTION_ROW
    components: ButtonComponent[]
}

export interface TextDisplayComponent {
    type: typeof ComponentType.TEXT_DISPLAY
    content: string
}

export interface ThumbnailComponent {
    type: typeof ComponentType.THUMBNAIL
    media: UnfurledMedia
    description?: string
    spoiler?: boolean
}

export interface SectionComponent {
    type: typeof ComponentType.SECTION
    components: TextDisplayComponent[]
    accessory: ThumbnailComponent | ButtonComponent
}

export interface MediaGalleryItem {
    media: UnfurledMedia
    description?: string
    spoiler?: boolean
}

export interface MediaGalleryComponent {
    type: typeof ComponentType.MEDIA_GALLERY
    items: MediaGalleryItem[]
}

export interface FileComponent {
    type: typeof ComponentType.FILE
    file: UnfurledMedia
    spoiler?: boolean
}

export interface SeparatorComponent {
    type: typeof ComponentType.SEPARATOR
    /** Whether a line is drawn. Defaults to true. */
    divider?: boolean
    /** 1 small, 2 large. */
    spacing?: 1 | 2
}

/** What a container holds and what a message can hold at its top level. */
export type ContentComponent =
    | ActionRowComponent
    | TextDisplayComponent
    | SectionComponent
    | MediaGalleryComponent
    | FileComponent
    | SeparatorComponent

export interface ContainerComponent {
    type: typeof ComponentType.CONTAINER
    components: ContentComponent[]
    accent_color?: number | null
    spoiler?: boolean
}

/** A top-level component of a Components V2 message. */
export type TopLevelComponent = ContentComponent | ContainerComponent

/** Any component, at any depth. */
export type AnyComponent = TopLevelComponent | ButtonComponent | ThumbnailComponent

/** A colour Discord stores as a number, as CSS; null for none. */
export function colorOf(value: number | null | undefined): string | null {
    if (!value) return null
    return hexOf(value)
}

/** A colour number as a CSS hex colour, black included. */
export function hexOf(value: number): string {
    return `#${value.toString(16).padStart(6, '0')}`
}
