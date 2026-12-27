/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** A language an app offers, as its readers write its name. */
export interface LocaleOption {
    /** The code the app's i18n uses for it, such as `de` or `en-US`. */
    code: string
    /** The name in the language itself, such as `Deutsch`. */
    nativeName: string
}

const NATIVE_NAMES: Record<string, string> = {
    'de': 'Deutsch',
    'en': 'English',
    'en-US': 'English (US)',
    'en-GB': 'English (UK)',
    'es': 'Español',
    'fr': 'Français',
    'it': 'Italiano',
    'ja': '日本語',
    'ko': '한국어',
    'nl': 'Nederlands',
    'pl': 'Polski',
    'pt': 'Português',
    'pt-BR': 'Português (Brasil)',
    'ru': 'Русский',
    'sv': 'Svenska',
    'tr': 'Türkçe',
    'uk': 'Українська',
    'zh': '中文',
}

/**
 * The name of a language in that language: from the kit's list, else from the runtime, else the code.
 */
export function nativeNameOf(code: string): string {
    const known = NATIVE_NAMES[code]
    if (known) return known
    try {
        return new Intl.DisplayNames([code], {type: 'language'}).of(code) ?? code
    } catch {
        return code
    }
}

/** The options for a set of locale codes, each with its native name. */
export function localeOptions(codes: readonly string[]): LocaleOption[] {
    return codes.map(code => ({code, nativeName: nativeNameOf(code)}))
}
