/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {PLAYGROUND_THEME} from './theme'

/**
 * Style guide of the kit: consumes the module by path, shows every component in both languages.
 */
export default defineNuxtConfig({
    compatibilityDate: '2025-06-08',
    modules: ['@nuxtjs/i18n', '../src/nuxt/module'],
    i18n: {
        strategy: 'no_prefix',
        defaultLocale: 'en',
        langDir: '.',
        locales: [
            {code: 'de', language: 'de-DE', name: 'Deutsch', file: 'de.ts'},
            {code: 'en', language: 'en', name: 'English', file: 'en.ts'},
        ],
        detectBrowserLanguage: {useCookie: true, cookieKey: 'i18n_locale'},
    },
    rainbowUi: {
        theme: {endpoint: '/api/theme', policy: {}, themes: {playground: PLAYGROUND_THEME}},
    },
    devtools: {enabled: false},
})
