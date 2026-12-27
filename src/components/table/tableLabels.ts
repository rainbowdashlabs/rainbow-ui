/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {computed, inject, provide, toValue, type ComputedRef, type InjectionKey, type MaybeRefOrGetter} from 'vue'
import {useI18n} from 'vue-i18n'

/** Every text the tables show, each one replaceable by the app. */
export interface TableLabels {
    yes: string
    no: string
    cancel: string
    apply: string
    /** The choice that stands for an empty cell. */
    empty: string
    noValues: string
    selectAll: string
    selectNone: string
    columns: string
    range: string
    from: string
    before: string
    expandYear: string
    expandMonth: string
    numberRange: string
    atLeast: string
    atMost: string
    sortLabel: string
    unsorted: string
    direction: string
    filterColumns: string
    /** Label of the filter of a column. */
    filterBy: (column: string) => string
    /** Label of the sort of a column. */
    sortBy: (column: string) => string
}

/** The entries of a partial that hold a text, so an unset one leaves the text beneath in place. */
export function definedLabels(labels: Partial<TableLabels> | null | undefined): Partial<TableLabels> {
    return Object.fromEntries(Object.entries(labels ?? {}).filter(([, value]) => value !== undefined)) as Partial<TableLabels>
}

const TABLE_LABELS: InjectionKey<ComputedRef<TableLabels>> = Symbol('rui-table-labels')

/**
 * The table texts in effect: the kit's own, replaced by what the components around this one set,
 * replaced in turn by `own`. The result is handed down as well, so whatever this component holds
 * shows the same texts.
 */
export function useTableLabels(own?: MaybeRefOrGetter<Partial<TableLabels> | undefined>): ComputedRef<TableLabels> {
    const {t} = useI18n()
    const surrounding = inject(TABLE_LABELS, null)
    const labels = computed(() => ({
        yes: t('rui.common.yes'),
        no: t('rui.common.no'),
        cancel: t('rui.common.cancel'),
        apply: t('rui.table.apply'),
        empty: t('rui.table.empty'),
        noValues: t('rui.table.noValues'),
        selectAll: t('rui.table.selectAll'),
        selectNone: t('rui.table.selectNone'),
        columns: t('rui.table.columns'),
        range: t('rui.table.range'),
        from: t('rui.table.from'),
        before: t('rui.table.before'),
        expandYear: t('rui.table.expandYear'),
        expandMonth: t('rui.table.expandMonth'),
        numberRange: t('rui.table.numberRange'),
        atLeast: t('rui.table.atLeast'),
        atMost: t('rui.table.atMost'),
        sortLabel: t('rui.table.sortLabel'),
        unsorted: t('rui.table.unsorted'),
        direction: t('rui.table.direction'),
        filterColumns: t('rui.table.filterColumns'),
        filterBy: (column: string) => t('rui.table.by', {column}),
        sortBy: (column: string) => t('rui.table.sortBy', {column}),
        ...definedLabels(surrounding?.value),
        ...definedLabels(toValue(own)),
    }))
    provide(TABLE_LABELS, labels)
    return labels
}
