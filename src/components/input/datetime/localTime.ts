/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
function pad2(value: number): string {
    return String(value).padStart(2, '0')
}

/** A date as `YYYY-MM-DD` on the reader's own clock. */
export function toIsoDate(date: Date): string {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

/**
 * A stored instant as a `datetime-local` field holds it, on the reader's own clock. Returns an empty
 * string for nothing or for what no clock could read.
 */
export function instantToLocalInput(iso?: string | null): string {
    if (!iso) return ''
    const parsed = new Date(iso)
    if (Number.isNaN(parsed.getTime())) return ''
    return `${toIsoDate(parsed)}T${pad2(parsed.getHours())}:${pad2(parsed.getMinutes())}`
}

/**
 * The moment a `datetime-local` field holds, as a stored instant: the inverse of
 * {@link instantToLocalInput}. Returns an empty string for nothing or for what no clock could read.
 */
export function localInputToInstant(value?: string | null): string {
    if (!value) return ''
    const parsed = new Date(value)
    if (Number.isNaN(parsed.getTime())) return ''
    return parsed.toISOString()
}

/**
 * The end of a span whose start was moved, moved by as much, so the span stays as long as it was.
 * Returns an empty string when any of the three cannot be read.
 */
export function endFollowingStart(previousStart: string, start: string, end: string): string {
    const before = new Date(previousStart).getTime()
    const after = new Date(start).getTime()
    const ends = new Date(end).getTime()
    if ([before, after, ends].some(Number.isNaN)) return ''
    return new Date(ends + after - before).toISOString()
}
