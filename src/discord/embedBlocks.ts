/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import type {Embed} from './types'

/** The blocks an embed is built from, in the order Discord draws them. */
export type EmbedBlock = 'author' | 'title' | 'description' | 'color' | 'fields' | 'image' | 'thumbnail' | 'footer' | 'timestamp'

/** Every block, in Discord's order. */
export const EMBED_BLOCKS: readonly EmbedBlock[] = ['author', 'title', 'description', 'fields', 'image', 'thumbnail', 'footer', 'timestamp', 'color']

/** Whether an embed holds a block. */
export function hasBlock(embed: Embed, block: EmbedBlock): boolean {
    switch (block) {
        case 'author': return !!embed.author
        case 'title': return embed.title !== undefined
        case 'description': return embed.description !== undefined
        case 'color': return embed.color !== undefined
        case 'fields': return !!embed.fields
        case 'image': return !!embed.image
        case 'thumbnail': return !!embed.thumbnail
        case 'footer': return !!embed.footer
        case 'timestamp': return embed.timestamp !== undefined
    }
}
