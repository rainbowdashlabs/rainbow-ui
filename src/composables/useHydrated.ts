/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {useMounted} from '@vueuse/core'
import {computed, readonly, ref, type Ref} from 'vue'
import {appSetting} from '../util/appSetting'

const hydrationProbe = appSetting<() => boolean>(() => false)

/**
 * Sets how the kit learns whether the app is hydrating a page the server sent. The Nuxt module
 * sets it from `useNuxtApp().isHydrating`; an app rendered in the browser alone needs none.
 */
export function setHydrationProbe(probe: () => boolean) {
    hydrationProbe.set(probe)
}

/**
 * Whether a component may show what only the browser knows, such as the width of the screen or the
 * kind of pointer.
 *
 * <p>A component set up while the browser takes up the page the server sent reads false until it is
 * mounted. The server knows none of those facts, and a first render in the browser that already
 * knew them would disagree with its markup: Vue repairs a structure that disagrees with a console
 * error and keeps a class that disagrees for good. A component set up any later has nothing to agree
 * with and reads true from the start, so a page rendered in the browser alone never draws twice. On
 * the server it reads false, as the first render in the browser does.
 */
export function useHydrated(): Readonly<Ref<boolean>> {
    if (import.meta.env.SSR) return readonly(ref(false))
    const hydrating = hydrationProbe.get()()
    const mounted = useMounted()
    return computed(() => !hydrating || mounted.value)
}
