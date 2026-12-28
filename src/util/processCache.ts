/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */

/** Values made from their key alone, each made once. */
export interface ProcessCache<K, V> {
    get(key: K): V
    forget(key: K): void
}

/**
 * A cache of values that depend on their key and nothing else, such as a collator for a language
 * or the emoji names of one, so one server process can share them between every request it renders.
 *
 * <p>Not for anything a request or a reader changes: that belongs in `useState`, or in
 * {@link browserRef} where only the browser writes it.
 *
 * @param make makes the value of a key the first time it is asked for, or again after it was forgotten
 */
export function processCache<K, V>(make: (key: K) => V): ProcessCache<K, V> {
    const values = new Map<K, V>()
    return {
        get(key) {
            if (!values.has(key)) values.set(key, make(key))
            return values.get(key) as V
        },
        forget(key) {
            values.delete(key)
        },
    }
}
