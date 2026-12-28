/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {type RendererPlugin, useRuntimeConfig} from 'nuxt/server'
import {policyElement, themeScript, themeStyle} from '../../../theme/document'
import {createPolicySource, endpointUrl} from '../../../theme/endpoint'
import type {ThemePolicyLayer} from '../../../theme/policy'
import {registerThemes} from '../../../theme/themes'
import {appThemes} from '../appThemes'

const policyFor = createPolicySource()

/**
 * Puts the theme into every response before the browser paints anything: the inline script that
 * settles light or dark and the chosen theme, the style block of every offered theme and the
 * resolved policy for the client. Without it the page arrives in the stock colours and swaps once
 * the app has started, which shows as a flash.
 */
export default (({hooks}) => {
    hooks.hook('render:html', async html => {
        const config = useRuntimeConfig()
        const kit = config.rainbowUi as {themeEndpoint?: string; backendUrl?: string} | undefined
        const backendUrl = kit?.backendUrl || (config.backendUrl as string | undefined) || ''
        const base = (config.public.rainbowUi as {themePolicy?: ThemePolicyLayer} | undefined)?.themePolicy ?? {}
        registerThemes(appThemes(config.public.rainbowUi))
        const policy = await policyFor(base, endpointUrl(kit?.themeEndpoint ?? '', backendUrl))
        html.head.unshift(themeScript(policy))
        html.head.push(themeStyle(policy), policyElement(policy))
    })
}) satisfies RendererPlugin
