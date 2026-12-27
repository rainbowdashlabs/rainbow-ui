/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {safeExternalUrl} from './safeUrl'

describe('safeExternalUrl', () => {
    it('keeps web addresses and, where asked, mail addresses', () => {
        expect(safeExternalUrl(' https://example.org/a ')).toBe('https://example.org/a')
        expect(safeExternalUrl('mailto:team@example.org')).toBeUndefined()
        expect(safeExternalUrl('mailto:team@example.org', true)).toBe('mailto:team@example.org')
    })

    it('refuses everything else', () => {
        for (const url of ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'data:text/html,x', '//evil.example', '/relative', 42, null]) {
            expect(safeExternalUrl(url, true)).toBeUndefined()
        }
    })
})
