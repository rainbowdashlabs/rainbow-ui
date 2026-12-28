/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** How Discord writes a timestamp: `t` and `T` a time, `d` and `D` a date, `f` and `F` both, `R` relative. */
export type TimestampStyle = 't' | 'T' | 'd' | 'D' | 'f' | 'F' | 'R'

/** A piece of a line of Discord markdown. */
export type InlineNode =
    | {kind: 'text', text: string}
    | {kind: 'bold' | 'italic' | 'underline' | 'strike' | 'spoiler', children: InlineNode[]}
    | {kind: 'code', text: string}
    | {kind: 'link', url: string, children: InlineNode[]}
    | {kind: 'url', url: string}
    | {kind: 'user' | 'role' | 'channel', id: string}
    | {kind: 'everyone' | 'here'}
    | {kind: 'emoji', id: string, name: string, animated: boolean}
    | {kind: 'timestamp', seconds: number, style: TimestampStyle}
    | {kind: 'break'}

/** A block of Discord markdown. */
export type BlockNode =
    | {kind: 'paragraph', children: InlineNode[]}
    | {kind: 'blank'}
    | {kind: 'heading', level: 1 | 2 | 3, children: InlineNode[]}
    | {kind: 'subtext', children: InlineNode[]}
    | {kind: 'quote', children: BlockNode[]}
    | {kind: 'codeblock', language: string | null, text: string}
    | {kind: 'list', ordered: boolean, start: number, items: BlockNode[][]}

/** The furthest second from 1970 a JavaScript date can hold; a timestamp beyond it stays text. */
const LATEST_SECOND = 8.64e12

const DELIMITERS = [
    {mark: '**', kind: 'bold'},
    {mark: '__', kind: 'underline'},
    {mark: '~~', kind: 'strike'},
    {mark: '||', kind: 'spoiler'},
    {mark: '*', kind: 'italic'},
    {mark: '_', kind: 'italic'},
] as const

const TOKENS: {pattern: RegExp, node: (match: RegExpExecArray) => InlineNode}[] = [
    {pattern: /^<@!?(\d+)>/, node: match => ({kind: 'user', id: match[1]!})},
    {pattern: /^<@&(\d+)>/, node: match => ({kind: 'role', id: match[1]!})},
    {pattern: /^<#(\d+)>/, node: match => ({kind: 'channel', id: match[1]!})},
    {pattern: /^<(a?):(\w{2,32}):(\d+)>/, node: match => ({kind: 'emoji', animated: match[1] === 'a', name: match[2]!, id: match[3]!})},
    {pattern: /^<t:(-?\d{1,13})(?::([tTdDfFR]))?>/, node: match => Math.abs(Number(match[1])) <= LATEST_SECOND
            ? {kind: 'timestamp', seconds: Number(match[1]), style: (match[2] ?? 'f') as TimestampStyle}
            : {kind: 'text', text: match[0]}},
    {pattern: /^<(https?:\/\/[^\s>]+)>/, node: match => ({kind: 'url', url: match[1]!})},
    {pattern: /^@everyone\b/, node: () => ({kind: 'everyone'})},
    {pattern: /^@here\b/, node: () => ({kind: 'here'})},
    {pattern: /^https?:\/\/[^\s<]*[^\s<.,:;"')\]]/, node: match => ({kind: 'url', url: match[0]})},
]

const MASKED_LINK = /^\[([^\]\n]+)\]\((<)?(https?:\/\/[^\s()<>]+(?:\([^\s()<>]*\)[^\s()<>]*)*)>?\)/
const ESCAPABLE = /[\\*_~`|>#\-[\]()<@:]/
const WORD = /[\p{L}\p{N}]/u

function runAt(text: string, index: number): number {
    let end = index
    while (text[end] === text[index]) end++
    return end - index
}

/**
 * Where the mark opened before `from` closes, or -1. Escaped signs and code are stepped over. A run
 * longer than the mark closes at its end, so `***both***` closes the bold around an italic. A single
 * mark steps over a doubled one that closes on its own, so `*a **b** c*` is italic around bold.
 */
function closingOf(text: string, mark: string, from: number): number {
    let index = from
    while (index < text.length) {
        const char = text[index]!
        if (char === '\\') {
            index += 2
            continue
        }
        if (char === '`') {
            const end = text.indexOf('`', index + 1)
            index = end === -1 ? index + 1 : end + 1
            continue
        }
        if (index > from && text.startsWith(mark, index)) {
            const run = runAt(text, index)
            if (mark.length > 1) return index + run - mark.length
            if (run === 1 || run >= 3) return index + run - 1
            const nested = closingOf(text, mark + mark, index + 2)
            if (nested === -1) return index + 1
            index = nested + 2
            continue
        }
        index++
    }
    return -1
}

function delimited(text: string, index: number, links: boolean): {node: InlineNode, length: number} | null {
    for (const {mark, kind} of DELIMITERS) {
        if (!text.startsWith(mark, index)) continue
        const from = index + mark.length
        const end = closingOf(text, mark, from)
        if (end === -1) continue
        if (mark === '_' && (WORD.test(text[index - 1] ?? '') || WORD.test(text[end + 1] ?? ''))) continue
        return {node: {kind, children: parseInline(text.slice(from, end), links)}, length: end + mark.length - index}
    }
    return null
}

/**
 * Parses the inline markdown of one line or one run of lines into its pieces. Without `links`, as
 * inside a link's own text, addresses stay text, so no link ever holds another.
 */
export function parseInline(text: string, links = true): InlineNode[] {
    const nodes: InlineNode[] = []
    let plain = ''
    const flush = () => {
        if (plain) nodes.push({kind: 'text', text: plain})
        plain = ''
    }
    const push = (node: InlineNode) => {
        flush()
        nodes.push(node)
    }
    let index = 0
    while (index < text.length) {
        const char = text[index]!
        const rest = text.slice(index)
        if (char === '\\' && ESCAPABLE.test(text[index + 1] ?? '')) {
            plain += text[index + 1]
            index += 2
            continue
        }
        if (char === '\n') {
            push({kind: 'break'})
            index++
            continue
        }
        if (char === '`') {
            const run = rest.startsWith('``') ? '``' : '`'
            const end = text.indexOf(run, index + run.length)
            if (end > index + run.length) {
                push({kind: 'code', text: text.slice(index + run.length, end).trim() || text.slice(index + run.length, end)})
                index = end + run.length
                continue
            }
        }
        if (char === '[' && links) {
            const link = MASKED_LINK.exec(rest)
            if (link) {
                push({kind: 'link', url: link[3]!, children: parseInline(link[1]!, false)})
                index += link[0].length
                continue
            }
        }
        const token = TOKENS.find(candidate => candidate.pattern.test(rest))
        const node = token && (char === '<' || char === '@' || char === 'h') ? token.node(token.pattern.exec(rest)!) : null
        if (node && (links || node.kind !== 'url')) {
            push(node)
            index += token!.pattern.exec(rest)![0].length
            continue
        }
        if ('*_~|'.includes(char)) {
            const found = delimited(text, index, links)
            if (found) {
                push(found.node)
                index += found.length
                continue
            }
        }
        plain += char
        index++
    }
    flush()
    return nodes
}

const LIST_ITEM = /^(\s*)([-*]|(\d{1,9})\.)\s+(.*)$/
const HEADING = /^(#{1,3})\s+(.+)$/
const SUBTEXT = /^-#\s+(.+)$/
const FENCE_LANGUAGE = /^[\w+#.-]{1,32}$/

function isOrdered(line: string): boolean {
    return LIST_ITEM.exec(line)?.[3] !== undefined
}

/** Whether a line goes on a list: an item of the same kind, or any item indented under one. */
function continuesList(line: string, ordered: boolean): boolean {
    const item = LIST_ITEM.exec(line)
    if (!item) return false
    return item[1] !== '' || isOrdered(line) === ordered
}

function parseList(lines: string[]): BlockNode {
    const first = LIST_ITEM.exec(lines[0]!)!
    const indent = first[1]!.length
    const ordered = first[3] !== undefined
    const items: BlockNode[][] = []
    let current: string[] = []
    let nested: string[] = []
    const close = () => {
        if (!current.length) return
        const firstItem = nested.findIndex(line => LIST_ITEM.test(line))
        const continued = firstItem === -1 ? nested : nested.slice(0, firstItem)
        const sublist = firstItem === -1 ? [] : nested.slice(firstItem)
        const blocks: BlockNode[] = [{kind: 'paragraph', children: parseInline([...current, ...continued.map(line => line.trim())].join('\n'))}]
        if (sublist.length) blocks.push(parseList(sublist))
        items.push(blocks)
        current = []
        nested = []
    }
    for (const line of lines) {
        const item = LIST_ITEM.exec(line)
        if (item && item[1]!.length <= indent) {
            close()
            current = [item[4]!]
        } else {
            nested.push(line)
        }
    }
    close()
    return {kind: 'list', ordered, start: ordered ? Number(first[3]) : 1, items}
}

/**
 * The code block opening at a line, with the text after a fence closed on the same line and the
 * index of the line after the block; null where the line opens none or its fence never closes.
 */
function codeBlockAt(lines: readonly string[], index: number): {block: BlockNode, after: string, next: number} | null {
    const line = lines[index]!
    if (!line.startsWith('```')) return null
    const opening = line.slice(3)
    const sameLine = opening.indexOf('```')
    if (sameLine !== -1) {
        return {block: {kind: 'codeblock', language: null, text: opening.slice(0, sameLine)}, after: opening.slice(sameLine + 3), next: index + 1}
    }
    const close = lines.findIndex((candidate, at) => at > index && candidate.includes('```'))
    if (close === -1) return null
    const language = FENCE_LANGUAGE.test(opening.trim()) ? opening.trim() : null
    const body = [...(language || !opening ? [] : [opening]), ...lines.slice(index + 1, close)]
    const last = lines[close]!
    const before = last.slice(0, last.indexOf('```'))
    if (before) body.push(before)
    return {block: {kind: 'codeblock', language, text: body.join('\n')}, after: '', next: close + 1}
}

/**
 * Parses Discord markdown into blocks: code blocks, quotes (`>` per line, `>>>` for the rest),
 * headings 1 to 3, subtext, lists and lines. Discord keeps every line break, so a run of lines is
 * one paragraph with breaks and an empty line stays an empty line. Inside a quote (`quoted`) a
 * further `>` is text, as Discord does not nest quotes.
 */
export function parseDiscordMarkdown(source: string, quoted = false): BlockNode[] {
    const lines = source.replace(/\r\n?/g, '\n').split('\n')
    const blocks: BlockNode[] = []
    let paragraph: string[] = []
    const flush = () => {
        if (paragraph.length) blocks.push({kind: 'paragraph', children: parseInline(paragraph.join('\n'))})
        paragraph = []
    }
    let index = 0
    while (index < lines.length) {
        const line = lines[index]!
        const fenced = codeBlockAt(lines, index)
        if (fenced) {
            flush()
            blocks.push(fenced.block)
            if (fenced.after.trim()) paragraph.push(fenced.after)
            index = fenced.next
            continue
        }
        if (!quoted && line.startsWith('>>> ')) {
            flush()
            blocks.push({kind: 'quote', children: parseDiscordMarkdown([line.slice(4), ...lines.slice(index + 1)].join('\n'), true)})
            break
        }
        if (!quoted && (line.startsWith('> ') || line === '>')) {
            flush()
            const quotedLines: string[] = []
            while (index < lines.length && (lines[index]!.startsWith('> ') || lines[index] === '>')) {
                quotedLines.push(lines[index]!.slice(2))
                index++
            }
            blocks.push({kind: 'quote', children: parseDiscordMarkdown(quotedLines.join('\n'), true)})
            continue
        }
        const heading = HEADING.exec(line)
        if (heading) {
            flush()
            blocks.push({kind: 'heading', level: heading[1]!.length as 1 | 2 | 3, children: parseInline(heading[2]!)})
            index++
            continue
        }
        const subtext = SUBTEXT.exec(line)
        if (subtext) {
            flush()
            blocks.push({kind: 'subtext', children: parseInline(subtext[1]!)})
            index++
            continue
        }
        if (LIST_ITEM.exec(line)?.[1] === '') {
            flush()
            const listed: string[] = []
            const ordered = isOrdered(line)
            while (index < lines.length && (continuesList(lines[index]!, ordered) || /^\s{2,}\S/.test(lines[index]!))) {
                listed.push(lines[index]!)
                index++
            }
            blocks.push(parseList(listed))
            continue
        }
        if (!line.trim()) {
            flush()
            blocks.push({kind: 'blank'})
            index++
            continue
        }
        paragraph.push(line)
        index++
    }
    flush()
    return blocks
}
