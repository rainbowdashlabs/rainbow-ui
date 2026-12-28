/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** @vitest-environment happy-dom */
import {afterEach, describe, expect, it} from 'vitest'
import {
    buildDateTree,
    isTreeChecked,
    isTreeIndeterminate,
    joinDateTokens,
    matchesDateFilter,
    splitDateTokens,
    toggleTreeToken,
} from './dateFilter'

const originalZone = process.env.TZ

afterEach(() => {
    if (originalZone === undefined) delete process.env.TZ
    else process.env.TZ = originalZone
})

function tokensOf(...entries: string[]) {
    return splitDateTokens(new Set(entries))
}

describe('splitDateTokens / joinDateTokens', () => {
    it('reads every token kind and survives the round trip', () => {
        const set = new Set([
            '2026', '2025-03', '2024-12-31',
            'from:2024-01-01', 'before:2026-07-01',
        ])
        const tokens = splitDateTokens(set)
        expect(tokens.prefixes.sort()).toEqual(['2024-12-31', '2025-03', '2026'])
        expect(tokens.from).toBe('2024-01-01')
        expect(tokens.before).toBe('2026-07-01')
        expect(joinDateTokens(tokens)).toEqual(set)
    })

    it('treats an old flat filter as plain day checkmarks', () => {
        const tokens = tokensOf('2024-05-01', '2024-06-01')
        expect(tokens.prefixes).toHaveLength(2)
        expect(tokens.from).toBeNull()
    })
})

describe('matchesDateFilter', () => {
    it('OR-s the checkmark prefixes over year, month and day', () => {
        const tokens = tokensOf('2024', '2025-03', '2026-01-05')
        expect(matchesDateFilter('2024-11-30', tokens)).toBe(true)
        expect(matchesDateFilter('2025-03-14', tokens)).toBe(true)
        expect(matchesDateFilter('2026-01-05', tokens)).toBe(true)
        expect(matchesDateFilter('2025-04-01', tokens)).toBe(false)
        expect(matchesDateFilter('2026-01-06', tokens)).toBe(false)
    })

    it('does not let a year prefix swallow a longer year', () => {
        expect(matchesDateFilter('20261-01-01', tokensOf('2026'))).toBe(false)
    })

    it('filters a timestamp by its day', () => {
        expect(matchesDateFilter('2025-03-14T18:30:00Z', tokensOf('2025-03'))).toBe(true)
    })

    /** Half an hour before midnight UTC the column already writes the next day for a reader in Berlin. */
    it('filters a timestamp by the day the reader sees it on', () => {
        process.env.TZ = 'Europe/Berlin'
        expect(matchesDateFilter('2025-03-14T23:30:00Z', tokensOf('2025-03-15'))).toBe(true)
        expect(matchesDateFilter('2025-03-14T23:30:00Z', tokensOf('2025-03-14'))).toBe(false)
        expect(buildDateTree(['2025-03-31T22:30:00Z'])[0]!.months[0]!.days).toEqual(['2025-04-01'])
    })

    it('takes from inclusive and before exclusive', () => {
        const tokens = tokensOf('from:2025-01-01', 'before:2025-02-01')
        expect(matchesDateFilter('2025-01-01', tokens)).toBe(true)
        expect(matchesDateFilter('2025-01-31', tokens)).toBe(true)
        expect(matchesDateFilter('2025-02-01', tokens)).toBe(false)
        expect(matchesDateFilter('2024-12-31', tokens)).toBe(false)
    })

    it('AND-s the range with the checkmarks', () => {
        const tokens = tokensOf('2025', 'before:2025-06-01')
        expect(matchesDateFilter('2025-05-31', tokens)).toBe(true)
        expect(matchesDateFilter('2025-06-01', tokens)).toBe(false)
    })

})

describe('buildDateTree', () => {
    it('folds days into months into years, ascending', () => {
        const tree = buildDateTree(['2025-03-14', '2024-01-01', '2025-03-02', '2025-07-01'])
        expect(tree.map(y => y.year)).toEqual(['2024', '2025'])
        expect(tree[1]!.months.map(m => m.month)).toEqual(['2025-03', '2025-07'])
        expect(tree[1]!.months[0]!.days).toEqual(['2025-03-02', '2025-03-14'])
    })

    it('drops what does not read as a date and deduplicates', () => {
        const tree = buildDateTree(['2024-01-01', '2024-01-01T10:00:00Z', 'soon'])
        expect(tree).toHaveLength(1)
        expect(tree[0]!.months[0]!.days).toEqual(['2024-01-01'])
    })
})

describe('tree check states and toggling', () => {
    const tree = buildDateTree(['2025-03-02', '2025-03-14', '2025-07-01', '2026-01-05'])

    it('marks ancestors indeterminate and descendants checked', () => {
        const prefixes = ['2025-03']
        expect(isTreeChecked(prefixes, '2025-03-02')).toBe(true)
        expect(isTreeChecked(prefixes, '2025-03')).toBe(true)
        expect(isTreeChecked(prefixes, '2025')).toBe(false)
        expect(isTreeIndeterminate(prefixes, '2025')).toBe(true)
        expect(isTreeIndeterminate(prefixes, '2026')).toBe(false)
    })

    it('checking a year stores one token', () => {
        expect(toggleTreeToken([], '2025', tree)).toEqual(['2025'])
    })

    it('unchecking a day under a checked year unfolds into the siblings', () => {
        expect(toggleTreeToken(['2025'], '2025-03-14', tree))
            .toEqual(['2025-03-02', '2025-07'])
    })

    it('completing all children folds them into the parent', () => {
        expect(toggleTreeToken(['2025-03-02'], '2025-03-14', tree)).toEqual(['2025-03'])
        expect(toggleTreeToken(['2025-03'], '2025-07-01', tree)).toEqual(['2025'])
    })

    it('checking an indeterminate parent checks it whole', () => {
        expect(toggleTreeToken(['2025-03'], '2025', tree)).toEqual(['2025'])
    })
})
