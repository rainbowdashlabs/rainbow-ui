/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {defineNuxtPlugin, useRuntimeConfig} from 'nuxt/app'
import {initTheme} from '../../composables/useTheme'
import {readPagePolicy} from '../../theme/document'
import type {ThemePolicyLayer} from '../../theme/policy'

/**
 * Runtime side of the rainbow-ui module: starts the theme in the browser once the app is mounted,
 * so the first render matches the page the server sent.
 */
export default defineNuxtPlugin(nuxtApp => {
    if (import.meta.server) return
    const base = (useRuntimeConfig().public.rainbowUi as {themePolicy?: ThemePolicyLayer} | undefined)?.themePolicy ?? {}
    nuxtApp.hook('app:mounted', () => initTheme(readPagePolicy(document, base)))
    // TODO: install the link component
})
