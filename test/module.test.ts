/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {kitLocales} from '../src/nuxt/module'

describe('kit locales', () => {
    it('match the app locales by code', () => {
        expect(kitLocales(['de', {code: 'en'}])).toEqual([{code: 'de', file: 'de.ts'}, {code: 'en', file: 'en.ts'}])
    })

    it('match regional codes and languages to the kit language', () => {
        expect(kitLocales([{code: 'de-DE'}, {code: 'us', language: 'en-US'}]))
            .toEqual([{code: 'de-DE', file: 'de.ts'}, {code: 'us', file: 'en.ts'}])
    })

    it('never add a locale the app lacks and skip those without kit texts', () => {
        expect(kitLocales(['en', 'fr'])).toEqual([{code: 'en', file: 'en.ts'}])
    })
})
