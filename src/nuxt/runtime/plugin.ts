/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {config} from '@fortawesome/fontawesome-svg-core'
import {defineNuxtPlugin, useRuntimeConfig} from 'nuxt/app'
import {NuxtLink} from '#components'
import {setHydrationProbe} from '../../composables/useHydrated'
import {setLinkComponent} from '../../composables/linkComponent'
import {initTheme} from '../../composables/useTheme'
import {registerKitIcons} from '../../icons'
import {readPagePolicy} from '../../theme/document'
import type {ThemePolicyLayer} from '../../theme/policy'
import {followModifierKeys} from '../../util/modifierKeys'

/**
 * Runtime side of the rainbow-ui module: registers the kit's icons, draws links with a `NuxtLink`,
 * lets the kit detect when a page is hydrating, and starts the theme and the shift-key tracking in the
 * browser once the app is mounted, so the first render matches the page the server sent.
 *
 * FontAwesome's own stylesheet comes from the module's CSS, so it is not added at runtime.
 */
export default defineNuxtPlugin(nuxtApp => {
    config.autoAddCss = false
    registerKitIcons()
    setLinkComponent(NuxtLink)
    setHydrationProbe(() => nuxtApp.isHydrating ?? false)
    if (import.meta.server) return
    const base = (useRuntimeConfig().public.rainbowUi as {themePolicy?: ThemePolicyLayer} | undefined)?.themePolicy ?? {}
    nuxtApp.hook('app:mounted', () => {
        initTheme(readPagePolicy(document, base))
        followModifierKeys()
    })
})
