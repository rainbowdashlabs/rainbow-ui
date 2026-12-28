/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it, vi} from 'vitest'
import {isCustomEmoji, loadUnicodeEmoji, matchesEmoji} from './emojiData'

describe('unicode emoji', () => {
    it('groups them in Discord order with names in the language asked for', async () => {
        const german = await loadUnicodeEmoji('de-DE')
        expect(german[0]!.label).toBe('Smileys & Emotionen')
        expect(german[0]!.emoji[0]!.unicode).toBe('😀')
        expect(german.some(group => group.key === 'component')).toBe(false)
        const fallback = await loadUnicodeEmoji('xx')
        expect(fallback[0]!.emoji[0]!.label).toBe('grinning face')
    })

    it('matches every word of a search against name and search words', () => {
        expect(matchesEmoji({label: 'grinning face', tags: ['smile']}, 'face smile')).toBe(true)
        expect(matchesEmoji({label: 'grinning face', tags: ['smile']}, 'cat')).toBe(false)
    })

    it('distinguishes guild emoji ids from unicode', () => {
        expect(isCustomEmoji('123456')).toBe(true)
        expect(isCustomEmoji('😀')).toBe(false)
    })

    it('tries a language again after its load failed', async () => {
        vi.resetModules()
        vi.doMock('emojibase-data/de/compact.json', () => { throw new Error('offline') })
        const fresh = await import('./emojiData')
        await expect(fresh.loadUnicodeEmoji('de')).rejects.toThrow()
        vi.doUnmock('emojibase-data/de/compact.json')
        vi.resetModules()
        const again = await import('./emojiData')
        expect((await again.loadUnicodeEmoji('de')).length).toBeGreaterThan(0)
    })
})
