/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {beforeEach, describe, expect, it, vi} from 'vitest'
import {createI18n} from 'vue-i18n'
import {messages} from '../src/i18n'
import {policyElement, readPagePolicy, themeScript} from '../src/theme/document'
import {resolvePolicy} from '../src/theme/policy'
import {Feel, THEMES} from '../src/theme/themes'

const i18n = createI18n({legacy: false, locale: 'en', messages})
const root = document.documentElement

type MediaListener = (event: {matches: boolean}) => void
let mediaListeners: MediaListener[] = []
let systemPrefersDark = false

/** The theme state lives in its module, so every test loads a fresh copy of it. */
async function themeModule() {
    return import('../src/composables/useTheme')
}

beforeEach(() => {
    vi.resetModules()
    localStorage.clear()
    root.className = ''
    root.removeAttribute('style')
    delete root.dataset.theme
    delete root.dataset.feel
    mediaListeners = []
    systemPrefersDark = false
    window.matchMedia = vi.fn(() => ({
        matches: systemPrefersDark,
        addEventListener: (_: string, listener: MediaListener) => mediaListeners.push(listener),
    })) as unknown as typeof window.matchMedia
})

describe('useTheme', () => {
    it('paints the stored choice where the policy offers it', async () => {
        const {initTheme, useTheme} = await themeModule()
        localStorage.setItem('theme_name', 'forest')
        localStorage.setItem('dark_mode', 'dark')
        localStorage.setItem('feel', 'CORNERS')
        initTheme(resolvePolicy({enabledThemes: ['forest', 'ocean']}))

        expect(useTheme().activeTheme.value).toBe('forest')
        expect(root.classList.contains('dark')).toBe(true)
        expect(root.dataset.feel).toBe(Feel.CORNERS)
        expect(root.style.getPropertyValue('--color-primary')).toBe(THEMES.forest!.colors.dark.primary)
    })

    it('falls back to the default where the stored theme is not offered', async () => {
        const {initTheme, useTheme} = await themeModule()
        localStorage.setItem('theme_name', 'midnight')
        initTheme(resolvePolicy({enabledThemes: ['ocean']}))

        expect(useTheme().activeTheme.value).toBe('ocean')
        expect(root.dataset.theme).toBe('ocean')
    })

    it('stores choices and counts repaints', async () => {
        const {initTheme, useTheme, useThemePaint} = await themeModule()
        initTheme()
        const {revision} = useThemePaint()
        const before = revision.value

        useTheme().setTheme('lavender')
        useTheme().setDarkMode('light')

        expect(localStorage.getItem('theme_name')).toBe('lavender')
        expect(localStorage.getItem('dark_mode')).toBe('light')
        expect(root.classList.contains('light')).toBe(true)
        expect(revision.value).toBe(before + 2)
    })

    it('keeps the rest of the stored choice when something is chosen before the start', async () => {
        const {initTheme, useTheme} = await themeModule()
        localStorage.setItem('feel', 'CORNERS')
        localStorage.setItem('dark_mode', 'dark')

        useTheme().setTheme('forest')
        initTheme()

        expect(localStorage.getItem('feel')).toBe('CORNERS')
        expect(useTheme().darkMode.value).toBe('dark')
        expect(useTheme().activeTheme.value).toBe('forest')
    })

    it('keeps a policy the app set before the start', async () => {
        const {initTheme, useTheme} = await themeModule()
        useTheme().setPolicy(resolvePolicy({defaultTheme: 'ocean', allowUserTheme: false}))
        initTheme(resolvePolicy({defaultTheme: 'forest'}))

        expect(useTheme().activeTheme.value).toBe('ocean')
        expect(useTheme().offeredThemes.value).toEqual(['ocean'])
    })

    it('forgets the choice on reset', async () => {
        const {initTheme, useTheme} = await themeModule()
        initTheme()
        useTheme().setTheme('lavender')
        useTheme().resetChoice()

        expect(localStorage.getItem('theme_name')).toBeNull()
        expect(useTheme().activeTheme.value).toBe('ember')
    })

    it('follows the system while the appearance is left to it', async () => {
        const {initTheme, useTheme} = await themeModule()
        initTheme()
        expect(root.classList.contains('light')).toBe(true)

        mediaListeners.forEach(listener => listener({matches: true}))
        expect(useTheme().dark.value).toBe(true)
        expect(root.classList.contains('dark')).toBe(true)

        useTheme().setDarkMode('light')
        mediaListeners.forEach(listener => listener({matches: true}))
        expect(root.classList.contains('dark')).toBe(false)
    })
})

describe('page policy', () => {
    it('reads the policy the server wrote, sanitised again', () => {
        document.head.innerHTML = policyElement(resolvePolicy({defaultTheme: 'forest'}))
        expect(readPagePolicy(document, {}).defaultTheme).toBe('forest')
    })

    it('falls back to the base without an element or with an unreadable one', () => {
        document.head.innerHTML = ''
        expect(readPagePolicy(document, {defaultTheme: 'ocean'}).defaultTheme).toBe('ocean')
        document.head.innerHTML = '<script type="application/json" id="rui-theme-policy">{nope</script>'
        expect(readPagePolicy(document, {defaultTheme: 'ocean'}).defaultTheme).toBe('ocean')
    })
})

describe('first-paint script', () => {
    function run(script: string) {
        new Function(script.replace(/^<script>|<\/script>$/g, ''))()
    }

    it('sets the mode from the system when storage is blocked', () => {
        systemPrefersDark = true
        const storage = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
            throw new Error('blocked')
        })
        run(themeScript(resolvePolicy()))
        storage.mockRestore()

        expect(root.classList.contains('dark')).toBe(true)
        expect(root.dataset.theme).toBeUndefined()
    })

    it('sets the stored mode, theme and feel where the policy offers them', () => {
        localStorage.setItem('dark_mode', 'light')
        localStorage.setItem('theme_name', 'forest')
        localStorage.setItem('feel', 'CORNERS')
        run(themeScript(resolvePolicy({enabledThemes: ['forest'], lockFeel: true})))

        expect(root.classList.contains('light')).toBe(true)
        expect(root.dataset.theme).toBe('forest')
        expect(root.dataset.feel).toBeUndefined()
    })
})

describe('theme components', () => {
    it('cycle the appearance from the toggle', async () => {
        const {initTheme, useTheme} = await themeModule()
        const {default: ThemeToggle} = await import('../src/components/theme/ThemeToggle.vue')
        initTheme()
        const wrapper = mount(ThemeToggle, {global: {plugins: [i18n]}})

        await wrapper.get('button').trigger('click')

        expect(useTheme().darkMode.value).toBe('light')
        expect(wrapper.get('button').attributes('aria-label')).toBe('Switch between light and dark: Light')
    })

    it('offer only what the policy leaves open', async () => {
        const {initTheme} = await themeModule()
        const {default: ThemeSelector} = await import('../src/components/theme/ThemeSelector.vue')
        initTheme(resolvePolicy({defaultTheme: 'ocean', allowUserTheme: false, lockFeel: true}))
        const wrapper = mount(ThemeSelector, {global: {plugins: [i18n]}})

        expect(wrapper.find('[role="radiogroup"]').exists()).toBe(false)
        expect(wrapper.text()).not.toContain('Corners')
        expect(wrapper.findAll('button')).toHaveLength(3)
    })

    it('show every offered theme by its translated name', async () => {
        const {initTheme} = await themeModule()
        const {default: ThemeSelector} = await import('../src/components/theme/ThemeSelector.vue')
        initTheme(resolvePolicy({enabledThemes: ['forest', 'cb_protanopia']}))
        const wrapper = mount(ThemeSelector, {global: {plugins: [i18n]}})

        expect(wrapper.findAll('[role="radio"]').map(radio => radio.text())).toEqual(['Forest', 'Protanopia (red-weak)'])
    })
})
