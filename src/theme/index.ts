/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
export * from './themes'
export * from './contrast'
export * from './palette'
export * from './policy'
export * from './document'
export * from './endpoint'
export {
    initTheme,
    localThemeStorage,
    setThemeStorage,
    useTheme,
    useThemePaint,
    type ThemeChoice,
    type ThemePaint,
    type ThemeStorage,
} from '../composables/useTheme'
