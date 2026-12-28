/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {DEFAULT_THEME, DEFAULT_THEME_KEY, Feel, FEELS, type FeelValue, isFeel, type ModeColors, type ThemeColors, allThemes, themeDefinition} from './themes'

/**
 * What an app decided about how it looks, as its backend serves it from the theme endpoint.
 *
 * `enabledThemes` empty means every stock theme. `customThemeColors` is a JSON object of
 * {@link CustomThemeColors}, laid over whichever theme is shown.
 */
export interface ThemePolicy {
    defaultTheme: string
    defaultFeel: FeelValue
    lockFeel: boolean
    allowUserTheme: boolean
    enabledThemes: string[]
    customThemeColors: string | null
}

/** One level of a policy, such as an instance, a station or a guild. A missing or null field leaves the level above. */
export type ThemePolicyLayer = {[K in keyof ThemePolicy]?: ThemePolicy[K] | null}

/** The policy where nobody decided anything: the stock theme, rounded, every theme offered. */
export const DEFAULT_POLICY: ThemePolicy = {
    defaultTheme: DEFAULT_THEME_KEY,
    defaultFeel: Feel.ROUNDED,
    lockFeel: false,
    allowUserTheme: true,
    enabledThemes: [],
    customThemeColors: null,
}

/**
 * Colours laid over whichever theme is shown. Any token may be left out, and each one that is
 * given is a six-digit hex colour by the time it gets here.
 */
export interface CustomThemeColors {
    light?: Partial<ModeColors>
    dark?: Partial<ModeColors>
    bgLight?: string
    bgLightAccent?: string
    bgDark?: string
    bgDarkAccent?: string
}

const PAGE_TOKENS = ['bgLight', 'bgLightAccent', 'bgDark', 'bgDarkAccent'] as const
const MODE_TOKENS = [
    'primary', 'primaryAccent', 'secondary', 'secondaryAccent', 'info', 'infoAccent', 'success', 'error',
] as const
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

function isTheme(key: unknown): key is string {
    return typeof key === 'string' && themeDefinition(key) !== undefined
}

function intersect(current: string[], next: string[]): string[] {
    if (current.length === 0) return next
    if (next.length === 0) return current
    const filtered = current.filter(theme => next.includes(theme))
    return filtered.length > 0 ? filtered : current
}

/**
 * Resolves policy levels in order, from the broadest to the narrowest, over {@link DEFAULT_POLICY}.
 *
 * A narrower level replaces the default theme and the custom colours, and the default feel unless
 * a broader level locked it. It can only restrict the rest: a lock or a forbidden user theme stays,
 * and its enabled themes are intersected with the broader ones, unless that leaves none. Values that are not of the right
 * kind, such as an unknown feel, are ignored.
 */
export function resolvePolicy(...layers: (ThemePolicyLayer | null | undefined)[]): ThemePolicy {
    return layers.reduce<ThemePolicy>((policy, layer) => {
        if (!layer || typeof layer !== 'object') return policy
        const feel = !policy.lockFeel && isFeel(layer.defaultFeel) ? layer.defaultFeel : policy.defaultFeel
        const enabled = Array.isArray(layer.enabledThemes) ? layer.enabledThemes.filter(isTheme) : []
        return {
            defaultTheme: isTheme(layer.defaultTheme) ? layer.defaultTheme : policy.defaultTheme,
            defaultFeel: feel,
            lockFeel: policy.lockFeel || layer.lockFeel === true,
            allowUserTheme: policy.allowUserTheme && layer.allowUserTheme !== false,
            enabledThemes: intersect(policy.enabledThemes, enabled),
            customThemeColors: typeof layer.customThemeColors === 'string'
                ? layer.customThemeColors
                : policy.customThemeColors,
        }
    }, DEFAULT_POLICY)
}

/**
 * The themes somebody may pick. With the choice forbidden that is the default alone; otherwise the
 * enabled list, or the whole catalogue when the list is empty.
 */
export function offeredThemes(policy: ThemePolicy): string[] {
    if (!policy.allowUserTheme) return [defaultTheme(policy)]
    const enabled = policy.enabledThemes.filter(isTheme)
    return enabled.length > 0 ? enabled : Object.keys(allThemes())
}

/** The policy's default theme, or the first enabled one when the default is not enabled. */
export function defaultTheme(policy: ThemePolicy): string {
    const enabled = policy.enabledThemes.filter(isTheme)
    if (enabled.length === 0 || enabled.includes(policy.defaultTheme)) {
        return isTheme(policy.defaultTheme) ? policy.defaultTheme : DEFAULT_THEME_KEY
    }
    return enabled[0] as string
}

/** The theme somebody sees: their own choice where the policy offers it, the default everywhere else. */
export function effectiveTheme(policy: ThemePolicy, chosen: string | null | undefined): string {
    if (isTheme(chosen) && offeredThemes(policy).includes(chosen)) return chosen
    return defaultTheme(policy)
}

/** The feels somebody may pick for a theme: none when the policy locks it, else what the theme supports. */
export function offeredFeels(policy: ThemePolicy, theme: string): FeelValue[] {
    if (policy.lockFeel) return []
    return themeDefinition(theme)?.supportedFeels ?? [...FEELS]
}

/**
 * The feel somebody sees: the policy's default when it is locked, else their choice or the default,
 * moved to the first feel the theme supports when it supports neither.
 */
export function effectiveFeel(policy: ThemePolicy, theme: string, chosen: FeelValue | null | undefined): FeelValue {
    const wanted = !policy.lockFeel && isFeel(chosen) ? chosen : policy.defaultFeel
    const supported = themeDefinition(theme)?.supportedFeels ?? [wanted]
    return supported.includes(wanted) ? wanted : supported[0] ?? Feel.ROUNDED
}

function expandHex(value: string): string {
    if (value.length !== 4) return value.toLowerCase()
    return ('#' + [...value.slice(1)].map(digit => digit + digit).join('')).toLowerCase()
}

function pickColors<K extends string>(source: unknown, keys: readonly K[]): Partial<Record<K, string>> {
    const picked: Partial<Record<K, string>> = {}
    if (!source || typeof source !== 'object') return picked
    const record = source as Record<string, unknown>
    for (const key of keys) {
        const value = record[key]
        if (typeof value === 'string' && HEX_COLOR.test(value)) picked[key] = expandHex(value)
    }
    return picked
}

/**
 * Reads custom colours. Anything that is not a known token holding a hex colour is left out,
 * because these values end up in a style block.
 */
export function parseCustomColors(json: string | null | undefined): CustomThemeColors | null {
    if (!json) return null
    let parsed: unknown
    try {
        parsed = JSON.parse(json)
    } catch {
        return null
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    const record = parsed as Record<string, unknown>
    return {
        ...pickColors(record, PAGE_TOKENS),
        light: pickColors(record.light, MODE_TOKENS),
        dark: pickColors(record.dark, MODE_TOKENS),
    }
}

/** A theme's colours with the custom colours laid over them; an unknown theme is the stock one. */
export function themeColors(theme: string, custom: CustomThemeColors | null): ThemeColors {
    const base = themeDefinition(theme)?.colors ?? DEFAULT_THEME.colors
    if (!custom) return base
    return {
        bgLight: custom.bgLight ?? base.bgLight,
        bgLightAccent: custom.bgLightAccent ?? base.bgLightAccent,
        bgDark: custom.bgDark ?? base.bgDark,
        bgDarkAccent: custom.bgDarkAccent ?? base.bgDarkAccent,
        light: {...base.light, ...custom.light},
        dark: {...base.dark, ...custom.dark},
    }
}
