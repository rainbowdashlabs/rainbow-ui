/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {flushPromises} from '@vue/test-utils'
import {usePagedList, type Page} from './usePagedList'

function deferred<T>() {
    let resolve!: (value: T) => void
    const promise = new Promise<T>(done => { resolve = done })
    return {promise, resolve}
}

const ROWS = Array.from({length: 23}, (_, index) => index + 1)

function serve(page: number, size: number): Promise<Page<number>> {
    return Promise.resolve({items: ROWS.slice((page - 1) * size, page * size), total: ROWS.length})
}

describe('usePagedList', () => {
    it('loads a page and counts the pages from the total', async () => {
        const list = usePagedList({fetch: serve, pageSize: 10})
        await list.load()
        expect(list.items.value).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
        expect(list.pageCount.value).toBe(3)
        await list.goTo(3)
        expect(list.items.value).toEqual([21, 22, 23])
        expect(list.page.value).toBe(3)
    })

    it('keeps the page asked for last when an older one lands later', async () => {
        const slow = deferred<Page<number>>()
        const list = usePagedList<number>({fetch: page => page === 2 ? slow.promise : serve(page, 10), pageSize: 10})
        const older = list.goTo(2)
        await list.goTo(3)
        slow.resolve({items: [99], total: 23})
        await older
        expect(list.page.value).toBe(3)
        expect(list.items.value).toEqual([21, 22, 23])
    })

    it('moves back to the last page when the list shrank under it', async () => {
        let rows = ROWS
        const list = usePagedList<number>({
            fetch: (page, size) => Promise.resolve({items: rows.slice((page - 1) * size, page * size), total: rows.length}),
            pageSize: 10,
        })
        await list.goTo(3)
        rows = ROWS.slice(0, 12)
        await list.load()
        expect(list.page.value).toBe(2)
        expect(list.items.value).toEqual([11, 12])
    })

    it('returns to the first page on reset and rejects a failed fetch', async () => {
        let fail = false
        const list = usePagedList<number>({fetch: (page, size) => fail ? Promise.reject(new Error('down')) : serve(page, size), pageSize: 10})
        await list.goTo(2)
        await list.load(true)
        expect(list.page.value).toBe(1)
        fail = true
        await expect(list.goTo(2)).rejects.toThrow('down')
        expect(list.loading.value).toBe(false)
        expect(list.page.value).toBe(1)
    })

    it('goes back to the first page when the list emptied', async () => {
        let rows = ROWS
        const list = usePagedList({fetch: (page, size) => Promise.resolve({items: rows.slice((page - 1) * size, page * size), total: rows.length}), pageSize: 10})
        await list.goTo(3)
        rows = []
        await list.load()
        expect(list.page.value).toBe(1)
        expect(list.pageCount.value).toBe(1)
    })

    it('fetches the page its model is set to and holds a failure instead of rejecting', async () => {
        let fail = false
        const list = usePagedList({fetch: (page, size) => fail ? Promise.reject(new Error('down')) : serve(page, size), pageSize: 10})
        list.pageModel.value = 2
        await flushPromises()
        expect(list.page.value).toBe(2)
        expect(list.items.value[0]).toBe(11)

        fail = true
        list.pageModel.value = 3
        await flushPromises()
        expect(list.page.value).toBe(2)
        expect((list.error.value as Error).message).toBe('down')
    })
})
