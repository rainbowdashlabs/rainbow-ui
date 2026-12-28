/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {pageWindow, type PageSlot} from './pageWindow'

function written(slots: PageSlot[]): string {
    return slots.map(slot => slot.kind === 'page' ? String(slot.page) : '…').join(' ')
}

describe('pageWindow', () => {
    it('shows every page of a short list', () => {
        expect(written(pageWindow(2, 4))).toBe('1 2 3 4')
    })

    it('keeps first, last and the neighbours of the current page', () => {
        expect(written(pageWindow(10, 20))).toBe('1 … 9 10 11 … 20')
    })

    it('shows a single left-out page instead of a gap', () => {
        expect(written(pageWindow(4, 20))).toBe('1 2 3 4 5 … 20')
    })

    it('has one page for a list of one', () => {
        expect(written(pageWindow(1, 1))).toBe('1')
    })
})
