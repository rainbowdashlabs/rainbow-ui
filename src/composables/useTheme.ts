/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {computed} from 'vue'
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
import {appSetting} from '../util/appSetting'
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

const storage = appSetting<ThemeStorage>(localThemeStorage)

const ownPolicy = browserShallowRef<ThemePolicy | null>(null)
const policySetByApp = browserRef(false)
const choice = browserShallowRef<ThemeChoice>(EMPTY_CHOICE)
const choiceLoadedFrom = browserShallowRef<ThemeStorage | null>(null)
const systemQuery = browserShallowRef<MediaQueryList | null>(null)
const systemDark = browserRef(false)
const paint = browserShallowRef<ThemePaint>({revision: 0, dark: false})

function currentPolicy(): ThemePolicy {
    return ownPolicy.value ?? DEFAULT_POLICY
}

function activeTheme(): string {
    return effectiveTheme(currentPolicy(), choice.value.theme)
}

function activeFeel(): FeelValue {
    return effectiveFeel(currentPolicy(), activeTheme(), choice.value.feel)
}

function darkMode(): DarkModeValue {
    return choice.value.darkMode ?? DarkMode.SYSTEM
}

function isDark(): boolean {
    return darkMode() === DarkMode.DARK || (darkMode() === DarkMode.SYSTEM && systemDark.value)
}

function customColors() {
    return parseCustomColors(currentPolicy().customThemeColors)
}

/** Writes the active theme onto the document root: mode class, attributes and every variable. */
function repaint() {
    const root = document.documentElement
    const dark = isDark()
    const theme = activeTheme()
    root.classList.toggle('dark', dark)
    root.classList.toggle('light', !dark)
    root.dataset.theme = theme
    root.dataset.feel = activeFeel()
    const colors = themeColors(theme, customColors())
    applyVariables({
        ...backgroundVariables(colors),
        ...feelVariables(activeFeel()),
        ...activeModeVariables(colors, dark),
    })
    paint.value = {revision: paint.value.revision + 1, dark}
}

function followSystem() {
    if (systemQuery.value || typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    systemQuery.value = query
    systemDark.value = query.matches
    query.addEventListener('change', event => {
        systemDark.value = event.matches
        if (darkMode() === DarkMode.SYSTEM) repaint()
    })
}

/** Loads the stored choice the first time it is needed, so a change never overwrites what was stored. */
function loadChoice() {
    if (choiceLoadedFrom.value === storage.get()) return
    choiceLoadedFrom.value = storage.get()
    choice.value = storage.get().load()
}

function choose(change: Partial<ThemeChoice>) {
    loadChoice()
    choice.value = {...choice.value, ...change}
    storage.get().save(choice.value)
    repaint()
}

/** Replaces where the choice is kept. Call it before the theme is first used. */
export function setThemeStorage(next: ThemeStorage) {
    storage.set(next)
}

/**
 * Starts the theme in the browser: takes the policy, loads the stored choice and paints it.
 * The Nuxt module calls it once the app is mounted; apps without the module call it themselves.
 * A policy the app already set through `setPolicy` stays, since it is the narrower one.
 */
export function initTheme(initialPolicy: ThemePolicy = DEFAULT_POLICY) {
    if (!policySetByApp.value) ownPolicy.value = initialPolicy
    choiceLoadedFrom.value = storage.get()
    choice.value = storage.get().load()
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
        policy: computed(currentPolicy),
        activeTheme: computed(activeTheme),
        activeFeel: computed(activeFeel),
        darkMode: computed(darkMode),
        dark: computed(isDark),
        offeredThemes: computed(() => offeredThemes(currentPolicy())),
        offeredFeels: computed(() => offeredFeels(currentPolicy(), activeTheme())),
        customColors: computed(customColors),
        setTheme: (theme: string) => choose({theme}),
        setFeel: (feel: FeelValue) => choose({feel}),
        setDarkMode: (mode: DarkModeValue) => choose({darkMode: mode}),
        resetChoice: () => choose(EMPTY_CHOICE),
        setPolicy: (next: ThemePolicy) => {
            policySetByApp.value = true
            ownPolicy.value = next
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
