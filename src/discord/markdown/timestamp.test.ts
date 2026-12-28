/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {formatTimestamp} from './timestamp'

describe('formatTimestamp', () => {
    const now = Date.UTC(2024, 0, 10, 12)

    it('measures a relative time from now in the largest unit', () => {
        expect(formatTimestamp(now / 1000 - 3 * 3600, 'R', 'en', now)).toBe('3 hours ago')
        expect(formatTimestamp(now / 1000 + 2 * 86400, 'R', 'de', now)).toBe('übermorgen')
    })

    it('writes a date in the given language', () => {
        expect(formatTimestamp(now / 1000, 'D', 'en', now)).toMatch(/January 1\d, 2024/)
    })
})
