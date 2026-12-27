/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {computed, readonly, ref, shallowRef, type Ref} from 'vue'

/** One page of a list as the server hands it over, with how many entries the whole list holds. */
export interface Page<T> {
    items: T[]
    total: number
}

/** How a {@link usePagedList} fetches and how big its pages are. */
export interface PagedListOptions<T> {
    /** Fetches one page, counted from 1, of the given size. */
    fetch: (page: number, pageSize: number) => Promise<Page<T>>
    /** Entries per page. Defaults to 25. */
    pageSize?: number
}

/**
 * A list the server hands over one numbered page at a time, for a {@link Pagination} below it.
 *
 * <p>The page asked for last wins: a page that lands after a newer request is dropped, so paging
 * fast never shows an older page under a newer number. A page past the end after the list shrank
 * moves back to the last one there is.
 *
 * <p>Failures are not swallowed: `load` and `goTo` reject, and the last one is held in `error` until
 * a page arrives, so the screen decides how a failed page looks.
 *
 * <p>`page` is read-only; a {@link Pagination} binds `v-model` to `pageModel`, which fetches the page
 * chosen and records a failure in `error` instead of rejecting.
 */
export function usePagedList<T>(options: PagedListOptions<T>) {
    const pageSize = options.pageSize ?? 25
    const items = shallowRef([]) as Ref<T[]>
    const total = ref(0)
    const page = ref(1)
    const loading = ref(false)
    const error = shallowRef<unknown>(null)
    let latest = 0

    const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))

    async function goTo(target: number) {
        const run = ++latest
        const wanted = Math.max(1, Math.floor(target))
        loading.value = true
        try {
            const result = await options.fetch(wanted, pageSize)
            if (run !== latest) return
            const last = Math.max(1, Math.ceil(result.total / pageSize))
            if (wanted > last && result.total > 0) {
                await goTo(last)
                return
            }
            items.value = result.items
            total.value = result.total
            page.value = result.total > 0 ? wanted : 1
            error.value = null
        } catch (failure) {
            if (run === latest) error.value = failure
            throw failure
        } finally {
            if (run === latest) loading.value = false
        }
    }

    /** Fetches the current page again, such as after a filter changed; back to the first page with `reset`. */
    function load(reset = false) {
        return goTo(reset ? 1 : page.value)
    }

    const pageModel = computed({
        get: () => page.value,
        set: (target: number) => {
            goTo(target).catch(() => undefined)
        },
    })

    return {items, total, page: readonly(page), pageModel, pageSize, pageCount, loading, error, goTo, load}
}
