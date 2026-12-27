/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
const collators = new Map<string, Intl.Collator>()

function collatorOf(locale: string | undefined, numeric: boolean): Intl.Collator {
    const key = `${locale ?? ''}:${numeric}`
    let collator = collators.get(key)
    if (!collator) {
        collator = new Intl.Collator(locale, {sensitivity: 'base', numeric})
        collators.set(key, collator)
    }
    return collator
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
