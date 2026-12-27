/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {processCache} from './processCache'

const collators = processCache((key: string) => {
    const [locale, numeric] = key.split('|')
    return new Intl.Collator(locale || undefined, {sensitivity: 'base', numeric: numeric === 'numeric'})
})

function collatorOf(locale: string | undefined, numeric: boolean): Intl.Collator {
    return collators.get(`${locale ?? ''}|${numeric ? 'numeric' : 'plain'}`)
}

/**
 * Compares two texts in the order of a language, ignoring case and accents, and numbers inside them
 * by their value when `numeric` is set.
 *
 * <p>Pass the interface language: without one the runtime's own is used, and a server and a browser
 * in different languages would then sort the same list differently.
 */
export function compareText(left: string, right: string, numeric = false, locale?: string): number {
    return collatorOf(locale, numeric).compare(left, right)
}
