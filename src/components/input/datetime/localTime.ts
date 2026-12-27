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

const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/

function dateOf(value: string): Date {
    return CALENDAR_DATE.test(value) ? new Date(`${value}T00:00:00`) : new Date(value)
}

function written(value: string | null | undefined, locale: string, options: Intl.DateTimeFormatOptions): string {
    if (!value) return ''
    const date = dateOf(value)
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(locale, options)
}

/**
 * A calendar date or a moment as a short date in the given language, on the reader's own clock. A
 * bare calendar date stays the day it is. Returns an empty string for nothing or what no clock could read.
 */
export function formatDate(value: string | null | undefined, locale: string): string {
    return written(value, locale, {day: '2-digit', month: '2-digit', year: 'numeric'})
}

/** A moment as a short date with hours and minutes in the given language, on the reader's own clock. */
export function formatDateTime(value: string | null | undefined, locale: string): string {
    return written(value, locale, {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'})
}

/** The name of a month, counted from 1, in the given language. */
export function monthName(month: number, locale: string): string {
    return new Date(2000, month - 1).toLocaleDateString(locale, {month: 'long'})
}
