<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup generic="Row">
import {useTableLabels, type TableLabels} from './tableLabels'
import {computed} from 'vue'
import ActionsMenu from '../../components/button/ActionsMenu.vue'
import DropdownMenuItem from '../../components/button/DropdownMenuItem.vue'
import IconButton from '../../components/button/IconButton.vue'
import SelectInput from '../../components/input/select/SelectInput.vue'
import type {DataTableApi} from '../../composables/useDataTable'

/**
 * The sort and the filters of a table shown as cards, which have no header to put them in.
 *
 * <p>The same columns sort and filter here as in the header of the table, so a reader on a phone
 * can narrow the list as far as one at a desk.
 */
const props = defineProps<{
  /** Texts to show in place of the kit's, beyond those the surrounding table sets. */
  labels?: Partial<TableLabels>
  table: DataTableApi<Row>
}>()

const texts = useTableLabels(() => props.labels)

const sortable = computed(() => props.table.visibleColumns.filter(column => props.table.isSortable(column)))
const filterable = computed(() => props.table.visibleColumns.filter(column => props.table.isFilterable(column)))

const sortKey = computed({
  get: () => props.table.sortKey ?? '',
  set: (key: string | number | null | undefined) => props.table.sortBy(key ? String(key) : null),
})
</script>

<template>
  <div class="flex items-center gap-2" data-testid="record-card-controls">
    <SelectInput v-model="sortKey" :aria-label="texts.sortLabel" class="flex-1">
      <option value="">{{ texts.unsorted }}</option>
      <option v-for="column in sortable" :key="column.key" :value="column.key">{{ column.label }}</option>
    </SelectInput>
    <IconButton
        :icon="table.sortDirection === 'asc' ? ['fas', 'sort-up'] : ['fas', 'sort-down']"
        :label="texts.direction"
        class="text-(--text-muted)"
        @click="table.flipSortDirection()"
    />
    <ActionsMenu
        v-if="filterable.length > 0"
        :icon="['fas', 'filter']"
        :label="texts.filterColumns"
        test-id="record-card-filters"
    >
      <DropdownMenuItem
          v-for="column in filterable"
          :key="column.key"
          :icon="table.hasFilter(column.key) ? ['fas', 'check'] : ['fas', 'filter']"
          @click="table.openFilter(column.key)"
      >
        {{ column.label }}
      </DropdownMenuItem>
    </ActionsMenu>
  </div>
</template>
