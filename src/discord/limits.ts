/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** Discord's limits on messages, embeds and Components V2, as its API documents them. */
export const DISCORD_LIMITS = {
    /** Characters of a message's own content. */
    content: 2000,
    /** Embeds on one message. */
    embeds: 10,
    /** Characters across title, description, field names and values, footer and author of all embeds. */
    embedTotal: 6000,
    embedTitle: 256,
    embedDescription: 4096,
    embedFields: 25,
    fieldName: 256,
    fieldValue: 1024,
    footerText: 2048,
    authorName: 256,
    /** Components of a Components V2 message, nested ones included. */
    components: 40,
    /** Characters across every text display of a Components V2 message. */
    componentText: 4000,
    /** Buttons in one action row. */
    rowButtons: 5,
    buttonLabel: 80,
    /** Text displays beside a section's accessory. */
    sectionTexts: 3,
    galleryItems: 10,
    mediaDescription: 1024,
} as const
