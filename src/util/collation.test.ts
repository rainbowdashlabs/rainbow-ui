/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {compareText} from './collation'

describe('compareText', () => {
    it('sorts in the given language', () => {
        expect(compareText('ä', 'z', false, 'de')).toBeLessThan(0)
        expect(compareText('ä', 'z', false, 'sv')).toBeGreaterThan(0)
    })

    it('sorts numbers by value when asked', () => {
        expect(compareText('item 10', 'item 9', true, 'en')).toBeGreaterThan(0)
        expect(compareText('item 10', 'item 9', false, 'en')).toBeLessThan(0)
    })
})
