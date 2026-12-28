/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {defineComponent, h} from 'vue'
import {describe, expect, it} from 'vitest'
import {useTableLabels, type TableLabels} from './tableLabels'

function nested(outer: Partial<TableLabels>, inner?: Partial<TableLabels>): TableLabels {
    let seen: TableLabels | null = null
    const Inner = defineComponent({
        setup() {
            const labels = useTableLabels(() => inner)
            seen = labels.value
            return () => null
        },
    })
    mount(defineComponent({
        setup() {
            useTableLabels(() => outer)
            return () => h(Inner)
        },
    }))
    return seen as unknown as TableLabels
}

describe('useTableLabels', () => {
    it('falls back to the kit texts', () => {
        const labels = nested({})
        expect(labels.apply).toBe('Apply')
        expect(labels.filterBy('Name')).toBe('Filter: Name')
    })

    it('hands texts down, the nearer ones winning', () => {
        const labels = nested({apply: 'Use', cancel: 'Back'}, {cancel: 'Leave'})
        expect(labels.apply).toBe('Use')
        expect(labels.cancel).toBe('Leave')
    })

    it('keeps the text beneath where a partial leaves an entry unset', () => {
        expect(nested({apply: 'Use'}, {apply: undefined}).apply).toBe('Use')
    })
})
