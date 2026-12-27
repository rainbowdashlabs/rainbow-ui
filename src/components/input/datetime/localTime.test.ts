/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {formatDate, monthName} from './localTime'

describe('locale-aware dates', () => {
    it('writes a calendar date in the given language, on the day it names', () => {
        expect(formatDate('2024-03-01', 'de')).toBe('01.03.2024')
        expect(formatDate('2024-03-01', 'en-US')).toBe('03/01/2024')
        expect(formatDate(null, 'de')).toBe('')
    })

    it('names a month in the given language', () => {
        expect(monthName(3, 'de')).toBe('März')
        expect(monthName(3, 'en')).toBe('March')
    })
})
