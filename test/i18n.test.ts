/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import de from '../src/i18n/de'
import en from '../src/i18n/en'

function keys(value: unknown, prefix = ''): string[] {
    if (typeof value !== 'object' || value === null) return [prefix]
    return Object.entries(value).flatMap(([key, child]) => keys(child, prefix ? `${prefix}.${key}` : key))
}

describe('kit messages', () => {
    it('have the same keys in German and English', () => {
        expect(keys(de).sort()).toEqual(keys(en).sort())
    })

    it('keep every text under the rui namespace', () => {
        expect(Object.keys(de)).toEqual(['rui'])
        expect(Object.keys(en)).toEqual(['rui'])
    })
})
