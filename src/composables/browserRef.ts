/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {readonly, ref, type Ref, shallowRef, type ShallowRef} from 'vue'

/**
 * State only the browser writes: toasts, the painted theme, caches of what the browser fetched.
 * A plain ref in the browser.
 *
 * On the server it is read-only. A module is evaluated once per server process, so a writable ref
 * there would be one value shared by every request; a read-only one keeps the literal initial value
 * for all of them. Vite's `import.meta.env.SSR` decides, which follows the test environment too.
 *
 * @param initial the value every server render sees and the browser starts from; a literal, never
 *                something read from the browser
 */
export function browserRef<T>(initial: T): Ref<T> {
    if (import.meta.env.SSR) return readonly(ref(initial)) as Ref<T>
    return ref(initial) as Ref<T>
}

/**
 * {@link browserRef} without deep reactivity in the browser, for values Vue should not proxy.
 *
 * @param initial the value every server render sees and the browser starts from
 */
export function browserShallowRef<T>(initial: T): ShallowRef<T> {
    if (import.meta.env.SSR) return readonly(shallowRef(initial)) as unknown as ShallowRef<T>
    return shallowRef(initial)
}
