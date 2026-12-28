/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import Pagination from './Pagination.vue'

function pager(props: {modelValue: number, pageCount: number} & Record<string, unknown>) {
    return mount(Pagination, {props: {'onUpdate:modelValue': () => undefined, ...props}})
}

describe('Pagination', () => {
    it('marks the current page and moves to a picked one', async () => {
        const wrapper = pager({modelValue: 2, pageCount: 5})
        expect(wrapper.get('[data-testid="page-2"]').attributes('aria-current')).toBe('page')
        await wrapper.get('[data-testid="page-4"]').trigger('click')
        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([4])
    })

    it('offers no previous page on the first and no next page on the last', () => {
        const first = pager({modelValue: 1, pageCount: 3})
        expect(first.get('button[aria-label="Previous page"]').attributes('disabled')).toBeDefined()
        const last = pager({modelValue: 3, pageCount: 3})
        expect(last.get('button[aria-label="Next page"]').attributes('disabled')).toBeDefined()
    })

    it('shows which entries the page holds', () => {
        expect(pager({modelValue: 2, pageCount: 3, total: 23, pageSize: 10}).get('[data-testid="pagination-range"]').text())
            .toBe('11–20 of 23')
    })

    it('draws nothing for a single page without a total', () => {
        expect(pager({modelValue: 1, pageCount: 1}).find('nav').exists()).toBe(false)
    })
})
