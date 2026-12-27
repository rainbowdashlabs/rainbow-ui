/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {computed, readonly} from 'vue'
import {STORAGE_KEYS} from '../theme/document'
import {activeModeVariables, applyVariables, backgroundVariables, feelVariables} from '../theme/palette'
import {
    DEFAULT_POLICY,
    effectiveFeel,
    effectiveTheme,
    offeredFeels,
    offeredThemes,
    parseCustomColors,
    type ThemePolicy,
    themeColors,
} from '../theme/policy'
import {DarkMode, type DarkModeValue, type FeelValue, isDarkMode, isFeel} from '../theme/themes'
import {browserRef, browserShallowRef} from './browserRef'

/** What somebody chose for themselves; null leaves the policy's default. */
export interface ThemeChoice {
    theme: string | null
    feel: FeelValue | null
    darkMode: DarkModeValue | null
}

/**
 * Where the choice is kept. The default keeps it in localStorage; an app that syncs it with an
 * account wraps that, or sets its own with {@link setThemeStorage}.
 */
export interface ThemeStorage {
    load(): ThemeChoice
    save(choice: ThemeChoice): void
}

/** How often the theme has repainted the page, and whether it painted it dark the last time. */
export interface ThemePaint {
    revision: number
    dark: boolean
}

const EMPTY_CHOICE: ThemeChoice = {theme: null, feel: null, darkMode: null}

function readKey(key: string): string | null {
    try {
        return localStorage.getItem(key) || null
    } catch {
        return null
    }
}

function writeKey(key: string, value: string | null) {
    try {
        if (value) localStorage.setItem(key, value)
        else localStorage.removeItem(key)
    } catch {
        return
    }
}

/** Keeps the choice in localStorage under `theme_name`, `feel` and `dark_mode`, which the first-paint script reads. */
export const localThemeStorage: ThemeStorage = {
    load() {
        const feel = readKey(STORAGE_KEYS.feel)
        const darkMode = readKey(STORAGE_KEYS.darkMode)
        return {
            theme: readKey(STORAGE_KEYS.theme),
            feel: isFeel(feel) ? feel : null,
            darkMode: isDarkMode(darkMode) ? darkMode : null,
        }
    },
    save(choice) {
        writeKey(STORAGE_KEYS.theme, choice.theme)
        writeKey(STORAGE_KEYS.feel, choice.feel)
        writeKey(STORAGE_KEYS.darkMode, choice.darkMode)
    },
}

let storage: ThemeStorage = localThemeStorage
let systemQuery: MediaQueryList | null = null
let choiceLoaded = false
let policySetByApp = false

const policy = browserShallowRef<ThemePolicy>(DEFAULT_POLICY)
const choice = browserShallowRef<ThemeChoice>(EMPTY_CHOICE)
const systemDark = browserRef(false)
const paint = browserShallowRef<ThemePaint>({revision: 0, dark: false})

const activeTheme = computed(() => effectiveTheme(policy.value, choice.value.theme))
const activeFeel = computed(() => effectiveFeel(policy.value, activeTheme.value, choice.value.feel))
const darkMode = computed<DarkModeValue>(() => choice.value.darkMode ?? DarkMode.SYSTEM)
const dark = computed(() => darkMode.value === DarkMode.DARK || (darkMode.value === DarkMode.SYSTEM && systemDark.value))
const themes = computed(() => offeredThemes(policy.value))
const feels = computed(() => offeredFeels(policy.value, activeTheme.value))
const customColors = computed(() => parseCustomColors(policy.value.customThemeColors))

/** Writes the active theme onto the document root: mode class, attributes and every variable. */
function repaint() {
    const root = document.documentElement
    root.classList.toggle('dark', dark.value)
    root.classList.toggle('light', !dark.value)
    root.dataset.theme = activeTheme.value
    root.dataset.feel = activeFeel.value
    const colors = themeColors(activeTheme.value, customColors.value)
    applyVariables({
        ...backgroundVariables(colors),
        ...feelVariables(activeFeel.value),
        ...activeModeVariables(colors, dark.value),
    })
    paint.value = {revision: paint.value.revision + 1, dark: dark.value}
}

function followSystem() {
    if (systemQuery || typeof window.matchMedia !== 'function') return
    systemQuery = window.matchMedia('(prefers-color-scheme: dark)')
    systemDark.value = systemQuery.matches
    systemQuery.addEventListener('change', event => {
        systemDark.value = event.matches
        if (darkMode.value === DarkMode.SYSTEM) repaint()
    })
}

/** Loads the stored choice the first time it is needed, so a change never overwrites what was stored. */
function loadChoice() {
    if (choiceLoaded) return
    choiceLoaded = true
    choice.value = storage.load()
}

function choose(change: Partial<ThemeChoice>) {
    loadChoice()
    choice.value = {...choice.value, ...change}
    storage.save(choice.value)
    repaint()
}

/** Replaces where the choice is kept. Call it before the theme is first used. */
export function setThemeStorage(next: ThemeStorage) {
    storage = next
    choiceLoaded = false
}

/**
 * Starts the theme in the browser: takes the policy, loads the stored choice and paints it.
 * The Nuxt module calls it once the app is mounted; apps without the module call it themselves.
 * A policy the app already set through `setPolicy` stays, since it is the narrower one.
 */
export function initTheme(initialPolicy: ThemePolicy = DEFAULT_POLICY) {
    if (!policySetByApp) policy.value = initialPolicy
    choiceLoaded = true
    choice.value = storage.load()
    followSystem()
    repaint()
}

/**
 * The theme somebody sees, read-only, with the operations that change it.
 *
 * `setPolicy` replaces the policy, for an app whose policy changes at runtime, such as a station
 * page with its own colours. Choices outside the policy stay stored and come back when a policy
 * offers them again. Changes made before the app is mounted are kept, but should come after
 * hydration, or theme components render differently from the page the server sent.
 */
export function useTheme() {
    return {
        policy: readonly(policy),
        activeTheme,
        activeFeel,
        darkMode,
        dark,
        offeredThemes: themes,
        offeredFeels: feels,
        customColors,
        setTheme: (theme: string) => choose({theme}),
        setFeel: (feel: FeelValue) => choose({feel}),
        setDarkMode: (mode: DarkModeValue) => choose({darkMode: mode}),
        resetChoice: () => choose(EMPTY_CHOICE),
        setPolicy: (next: ThemePolicy) => {
            policySetByApp = true
            policy.value = next
            repaint()
        },
    }
}

/**
 * What the theme last painted, for whatever has to follow it by hand: charts drawn on a canvas,
 * and colours read back from the browser.
 *
 * @return `dark`, whether the page is painted dark, and `revision`, which rises with every repaint
 */
export function useThemePaint() {
    return {
        dark: computed(() => paint.value.dark),
        revision: computed(() => paint.value.revision),
    }
}
