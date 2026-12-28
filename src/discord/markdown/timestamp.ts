/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import type {TimestampStyle} from './parse'

const FORMATS: Record<Exclude<TimestampStyle, 'R'>, Intl.DateTimeFormatOptions> = {
    t: {hour: '2-digit', minute: '2-digit'},
    T: {hour: '2-digit', minute: '2-digit', second: '2-digit'},
    d: {day: '2-digit', month: '2-digit', year: 'numeric'},
    D: {day: 'numeric', month: 'long', year: 'numeric'},
    f: {day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'},
    F: {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'},
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 365 * 24 * 3600],
    ['month', 30 * 24 * 3600],
    ['day', 24 * 3600],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1],
]

/**
 * A Discord timestamp as the reader's client writes it, in the given language on the reader's own
 * clock. `R` is measured from `now`, in the largest unit that fits.
 */
export function formatTimestamp(seconds: number, style: TimestampStyle, locale: string, now: number = Date.now()): string {
    const moment = new Date(seconds * 1000)
    if (Number.isNaN(moment.getTime())) return String(seconds)
    if (style !== 'R') return moment.toLocaleString(locale, FORMATS[style])
    const difference = Math.round((moment.getTime() - now) / 1000)
    const [unit, size] = UNITS.find(([, length]) => Math.abs(difference) >= length) ?? ['second', 1]
    return new Intl.RelativeTimeFormat(locale, {numeric: 'auto'}).format(Math.round(difference / size), unit)
}
