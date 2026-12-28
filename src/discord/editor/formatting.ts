/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** The marks the toolbar of a Discord markdown field offers. */
export type FormatKey = 'bold' | 'italic' | 'underline' | 'strike' | 'spoiler' | 'code' | 'codeBlock' | 'quote' | 'heading' | 'subtext' | 'list' | 'link'

/** One mark: what wraps the selection, or what leads each of its lines. */
interface Format {
    key: FormatKey
    icon: [string, string]
    /** Marks whole lines rather than a run of text. */
    line?: boolean
    before: string
    after: string
}

/** The toolbar's marks in the order it shows them. */
export const FORMATS: readonly Format[] = [
    {key: 'bold', icon: ['fas', 'bold'], before: '**', after: '**'},
    {key: 'italic', icon: ['fas', 'italic'], before: '*', after: '*'},
    {key: 'underline', icon: ['fas', 'underline'], before: '__', after: '__'},
    {key: 'strike', icon: ['fas', 'strikethrough'], before: '~~', after: '~~'},
    {key: 'spoiler', icon: ['fas', 'eye-slash'], before: '||', after: '||'},
    {key: 'code', icon: ['fas', 'code'], before: '`', after: '`'},
    {key: 'link', icon: ['fas', 'link'], before: '[', after: '](https://)'},
    {key: 'codeBlock', icon: ['fas', 'file-code'], line: true, before: '```\n', after: '\n```'},
    {key: 'quote', icon: ['fas', 'quote-left'], line: true, before: '> ', after: ''},
    {key: 'heading', icon: ['fas', 'heading'], line: true, before: '## ', after: ''},
    {key: 'subtext', icon: ['fas', 'text-height'], line: true, before: '-# ', after: ''},
    {key: 'list', icon: ['fas', 'list-ul'], line: true, before: '- ', after: ''},
]

/** A text after a mark was applied, with what stays selected. */
export interface Formatted {
    text: string
    selectionStart: number
    selectionEnd: number
}

/**
 * Applies a mark to the selection of a text. A mark that wraps a run puts its signs around the
 * selection, or takes them away where they already stand there; a mark of whole lines leads every
 * selected line with its sign, and a code block fences the lines in.
 */
export function applyFormat(text: string, start: number, end: number, key: FormatKey): Formatted {
    const format = FORMATS.find(entry => entry.key === key)!
    if (format.line && format.after === '') return prefixLines(text, start, end, format.before)
    const selected = text.slice(start, end)
    const wrapped = text.slice(start - format.before.length, start) === format.before
        && text.slice(end, end + format.after.length) === format.after
        && ownStars(text, start, end, format.before)
    if (wrapped) {
        const next = text.slice(0, start - format.before.length) + selected + text.slice(end + format.after.length)
        return {text: next, selectionStart: start - format.before.length, selectionEnd: end - format.before.length}
    }
    const next = text.slice(0, start) + format.before + selected + format.after + text.slice(end)
    return {text: next, selectionStart: start + format.before.length, selectionEnd: end + format.before.length}
}

/**
 * Whether the stars around a selection are the mark's own: one star is italic, two bold, three
 * both, so italic does not take away half of a bold mark.
 */
function ownStars(text: string, start: number, end: number, sign: string): boolean {
    if (!/^\*+$/.test(sign)) return true
    const run = (from: number, step: number) => {
        let count = 0
        while (text[from + count * step] === '*') count++
        return count
    }
    const before = run(start - 1, -1)
    const after = run(end, 1)
    return [sign.length, 3].includes(before) && [sign.length, 3].includes(after)
}

function prefixLines(text: string, start: number, end: number, prefix: string): Formatted {
    const lineStart = text.lastIndexOf('\n', start - 1) + 1
    const lineEnd = text.indexOf('\n', end) === -1 ? text.length : text.indexOf('\n', end)
    const lines = text.slice(lineStart, lineEnd).split('\n')
    const marked = lines.every(line => line.startsWith(prefix))
    const changed = lines.map(line => marked ? line.slice(prefix.length) : prefix + line).join('\n')
    const next = text.slice(0, lineStart) + changed + text.slice(lineEnd)
    return {text: next, selectionStart: lineStart, selectionEnd: lineStart + changed.length}
}
