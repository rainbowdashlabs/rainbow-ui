<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup generic="Row">
import {useTableLabels, type TableLabels} from './tableLabels'
import {computed} from 'vue'
import IconButton from '../../components/button/IconButton.vue'
import type {TableColumn} from './tableColumn'
import type {DataTableApi} from '../../composables/useDataTable'

/**
 * A column's title with its sort and filter controls beside it.
 *
 * <p>Both are real buttons so a column can be sorted and filtered from the keyboard. The filter
 * stops its click, because a header is often inside something that sorts when clicked.
 */
const props = defineProps<{
  /** Texts to show in place of the kit's, beyond those the surrounding table sets. */
  labels?: Partial<TableLabels>
  table: DataTableApi<Row>
  column: TableColumn<Row>
}>()

const texts = useTableLabels(() => props.labels)

const sorted = computed(() => props.table.ariaSort(props.column.key) !== 'none')
const filtered = computed(() => props.table.hasFilter(props.column.key))
</script>

<template>
  <span class="inline-flex items-center gap-0.5">
    {{ column.label }}
    <IconButton
        v-if="table.isSortable(column)"
        :class="sorted ? 'text-primary' : 'text-(--text-muted) hover:text-primary'"
        :icon="table.sortIcon(column.key)"
        :label="texts.sortBy(column.label)"
        class="-my-2 p-1!"
        data-testid="column-sort"
        @click="table.toggleSort(column.key)"
    />
    <IconButton
        v-if="table.isFilterable(column)"
        :class="filtered ? 'text-primary' : 'text-(--text-muted) hover:text-primary'"
        :icon="['fas', 'filter']"
        :label="texts.filterBy(column.label)"
        class="-my-2 p-1!"
        data-testid="column-filter-open"
        @click.stop="table.openFilter(column.key)"
    />
  </span>
</template>
