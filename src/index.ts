/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
export {messages} from './i18n'
export type {RainbowUiMessages} from './i18n'
export {browserRef, browserShallowRef} from './composables/browserRef'
export {
    initTheme,
    localThemeStorage,
    setThemeStorage,
    useTheme,
    useThemePaint,
    type ThemeChoice,
    type ThemePaint,
    type ThemeStorage,
} from './composables/useTheme'
export {default as ThemePicker} from './components/theme/ThemePicker.vue'
export {default as ThemeSelector} from './components/theme/ThemeSelector.vue'
export {default as ThemeToggle} from './components/theme/ThemeToggle.vue'
