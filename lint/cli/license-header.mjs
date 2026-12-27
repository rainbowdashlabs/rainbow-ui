/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */

/** The opening and closing marks of the comments a license header is written in. */
const HEADER_MARKS = [['/*', '*/'], ['<!--', '-->']]

/**
 * Where a file's license header stands: its first comment, after a shebang line if any, when that
 * comment holds an `SPDX-License-Identifier`.
 *
 * @param text the file's text
 * @returns `{start, end}` as offsets into the text, or null when the file opens with no license header
 */
export function licenseHeaderOf(text) {
    const shebang = text.startsWith('#!') ? text.indexOf('\n') + 1 : 0
    const start = shebang + (text.length - shebang - text.slice(shebang).trimStart().length)
    for (const [open, close] of HEADER_MARKS) {
        if (!text.startsWith(open, start)) continue
        const end = text.indexOf(close, start)
        if (end === -1) return null
        return text.slice(start, end).includes('SPDX-License-Identifier') ? {start, end: end + close.length} : null
    }
    return null
}
