/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */

/** A value an app sets while it starts, read wherever the kit needs it. */
export interface AppSetting<T> {
    get(): T
    set(value: T): void
}

/**
 * A setting of the whole app, such as the component links are drawn with or where comfort values are
 * kept. An app sets it once while it starts, in a plugin or before mounting, to a value that is the
 * same for every request a server process renders; that is what lets it live at module level.
 *
 * <p>Not for state: what differs between requests belongs in `useState`, what only the browser
 * writes in {@link browserRef}. A setting is not reactive either, since it is set before anything
 * reads it.
 *
 * @param initial the value until the app sets one
 */
export function appSetting<T>(initial: T): AppSetting<T> {
    let value = initial
    return {
        get: () => value,
        set: next => {
            value = next
        },
    }
}
