/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {h, type VNodeChild} from 'vue'
import type {BlockNode, InlineNode} from './parse'

/** Draws a run of inline nodes; `key` keeps each spoiler's open state apart. */
export type InlineRenderer = (nodes: InlineNode[], key: string) => VNodeChild[]

const HEADING_SIZES = {1: 'text-2xl', 2: 'text-xl', 3: 'text-base'} as const

function renderBlock(block: BlockNode, key: string, inline: InlineRenderer): VNodeChild {
    switch (block.kind) {
        case 'paragraph': return h('div', inline(block.children, key))
        case 'blank': return h('div', {class: 'h-[1.375em]', 'aria-hidden': 'true'})
        case 'heading': return h(`h${block.level}`, {class: ['my-2 font-bold leading-tight', HEADING_SIZES[block.level]]}, inline(block.children, key))
        case 'subtext': return h('div', {class: 'text-xs text-(--text-muted)'}, inline(block.children, key))
        case 'quote': return h('blockquote', {class: 'border-l-4 border-(--border) pl-3'}, renderBlocks(block.children, key, inline))
        case 'codeblock': return h('pre', {
            class: 'my-1 overflow-x-auto rounded border border-(--border) bg-(--bg-accent) p-2 font-mono text-[0.85em]',
            'data-language': block.language ?? undefined,
        }, h('code', block.text))
        case 'list': return h(block.ordered ? 'ol' : 'ul', {
            class: ['ml-6', block.ordered ? 'list-decimal' : 'list-disc'],
            start: block.ordered && block.start !== 1 ? block.start : undefined,
        }, block.items.map((item, index) => h('li', renderBlocks(item, `${key}.${index}`, inline))))
    }
}

/** Draws blocks of Discord markdown, each under its own key below `key`. */
export function renderBlocks(nodes: BlockNode[], key: string, inline: InlineRenderer): VNodeChild[] {
    return nodes.map((block, index) => renderBlock(block, `${key}.${index}`, inline))
}

/** A block's text as runs of inline text, for a title or a label: code blocks become inline code, list items a run. */
export function flattenBlock(block: BlockNode, key: string, inline: InlineRenderer): VNodeChild[] {
    switch (block.kind) {
        case 'blank': return []
        case 'codeblock': return inline([{kind: 'code', text: block.text}], key)
        case 'quote': return block.children.flatMap((child, index) => flattenBlock(child, `${key}.${index}`, inline))
        case 'list': return block.items.flatMap((item, index) =>
            [index ? ' ' : '', ...item.flatMap((child, at) => flattenBlock(child, `${key}.${index}.${at}`, inline))])
        default: return inline(block.children, key)
    }
}
