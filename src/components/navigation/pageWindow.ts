/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** One place in a row of page numbers: a page, or a gap standing for the pages left out. */
export type PageSlot = {kind: 'page', page: number} | {kind: 'gap', key: string}

/**
 * The page numbers shown for a position: always the first and the last, the current one with
 * `around` neighbours on each side, and a gap wherever pages are left out. A gap standing for a
 * single page shows that page instead, since the gap would take as much room.
 */
export function pageWindow(page: number, pageCount: number, around = 1): PageSlot[] {
    const shown = new Set<number>([1, pageCount])
    for (let offset = -around; offset <= around; offset++) {
        const candidate = page + offset
        if (candidate >= 1 && candidate <= pageCount) shown.add(candidate)
    }
    const pages = [...shown].sort((a, b) => a - b)
    const slots: PageSlot[] = []
    pages.forEach((current, index) => {
        const previous = pages[index - 1]
        if (previous !== undefined && current - previous === 2) slots.push({kind: 'page', page: previous + 1})
        else if (previous !== undefined && current - previous > 2) slots.push({kind: 'gap', key: `gap-${previous}`})
        slots.push({kind: 'page', page: current})
    })
    return slots
}
