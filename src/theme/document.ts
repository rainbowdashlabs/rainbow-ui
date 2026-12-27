/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {backgroundVariables, feelVariables, modeVariables, variablesCss} from './palette'
import {
    defaultTheme,
    offeredFeels,
    offeredThemes,
    parseCustomColors,
    resolvePolicy,
    type ThemePolicy,
    type ThemePolicyLayer,
    themeColors,
} from './policy'
import {FEELS} from './themes'

/** The id of the element the server writes the resolved policy into, as JSON. */
export const POLICY_ELEMENT_ID = 'rui-theme-policy'

/** The localStorage keys the default theme storage and the first-paint script read. */
export const STORAGE_KEYS = {theme: 'theme_name', feel: 'feel', darkMode: 'dark_mode'} as const

function themeRules(theme: string, policy: ThemePolicy, scope: string): string {
    const colors = themeColors(theme, parseCustomColors(policy.customThemeColors))
    return `${scope}{${variablesCss(backgroundVariables(colors))}}`
        + `${scope}.light{${variablesCss(modeVariables(colors.light, colors.bgLight))}}`
        + `${scope}.dark{${variablesCss(modeVariables(colors.dark, colors.bgDark))}}`
}

/**
 * The style block of the first paint: the policy's default theme on the root, every other offered
 * theme under `html[data-theme]`, and the feels under `html[data-feel]`.
 */
export function themeStyle(policy: ThemePolicy): string {
    const fallback = defaultTheme(policy)
    const alternatives = offeredThemes(policy)
        .filter(theme => theme !== fallback)
        .map(theme => themeRules(theme, policy, `html[data-theme="${theme}"]`))
    const feels = FEELS.map(feel => `html[data-feel="${feel}"]{${variablesCss(feelVariables(feel))}}`)
    const root = `:root{${variablesCss(feelVariables(policy.defaultFeel))}}`
    return `<style data-ssr-theme>${themeRules(fallback, policy, ':root')}${alternatives.join('')}${root}${feels.join('')}</style>`
}

/**
 * The inline script that runs before the first paint: it sets the dark or light class from what
 * this browser chose last, else from the system, and the theme and feel attributes where the policy
 * still offers them. Blocked storage still leaves the class from the system.
 */
export function themeScript(policy: ThemePolicy): string {
    const themes = JSON.stringify(offeredThemes(policy))
    const feels = JSON.stringify(offeredFeels(policy, defaultTheme(policy)))
    return `<script>(function(){var d=document.documentElement,s=null,m=null;`
        + `try{s=window.localStorage;m=s.getItem('${STORAGE_KEYS.darkMode}')}catch(e){s=null}`
        + `if(m!=='light'&&m!=='dark'){try{m=window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'}catch(e){m='light'}}`
        + `d.classList.add(m);if(!s)return;`
        + `try{var t=s.getItem('${STORAGE_KEYS.theme}');if(t&&${themes}.indexOf(t)>=0){d.dataset.theme=t}`
        + `var f=s.getItem('${STORAGE_KEYS.feel}');if(f&&${feels}.indexOf(f)>=0){d.dataset.feel=f}}catch(e){}`
        + `})()</script>`
}

/** The resolved policy as a JSON script element the client reads instead of asking the backend again. */
export function policyElement(policy: ThemePolicy): string {
    const json = JSON.stringify(policy).replace(/</g, '\\u003c')
    return `<script type="application/json" id="${POLICY_ELEMENT_ID}">${json}</script>`
}

/**
 * The policy the server wrote into a page, resolved and sanitised again, or the base policy where
 * the page carries none or an unreadable one.
 */
export function readPagePolicy(doc: Document, base: ThemePolicyLayer): ThemePolicy {
    const text = doc.getElementById(POLICY_ELEMENT_ID)?.textContent
    if (!text) return resolvePolicy(base)
    try {
        return resolvePolicy(JSON.parse(text) as ThemePolicyLayer)
    } catch {
        return resolvePolicy(base)
    }
}
