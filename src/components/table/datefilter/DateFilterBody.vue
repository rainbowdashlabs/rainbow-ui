<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {useTableLabels, type TableLabels} from '../tableLabels'
import {computed} from 'vue'
import FieldLabel from '../../../components/typography/FieldLabel.vue'
import DateInput from '../../../components/input/datetime/DateInput.vue'
import DateFilterTree from './DateFilterTree.vue'
import {joinDateTokens, splitDateTokens, type DateFilterTokens} from '../dateFilter'

/**
 * The body of a date column's filter: the from/before range and the year/month/day tree. Both read
 * and write the one token set the column filter state keeps, so applying and saving stay exactly what they are for
 * every other column.
 */
const props = defineProps<{
  /** Texts to show in place of the kit's, beyond those the surrounding table sets. */
  labels?: Partial<TableLabels>
  /** The column's distinct raw values, feeding the tree. */
  values: string[]
}>()

const selected = defineModel<Set<string>>({required: true})

const texts = useTableLabels(() => props.labels)

const tokens = computed(() => splitDateTokens(selected.value))

function patch(change: Partial<DateFilterTokens>) {
  selected.value = joinDateTokens({...tokens.value, ...change})
}

const prefixes = computed({
  get: () => tokens.value.prefixes,
  set: value => patch({prefixes: value}),
})
const from = computed({
  get: () => tokens.value.from ?? '',
  set: value => patch({from: value || null}),
})
const before = computed({
  get: () => tokens.value.before ?? '',
  set: value => patch({before: value || null}),
})
</script>

<template>
  <div class="space-y-3">
    <div>
      <FieldLabel>{{ texts.range }}</FieldLabel>
      <div class="grid grid-cols-2 gap-2">
        <label class="block text-xs">
          <span class="text-(--text-muted)">{{ texts.from }}</span>
          <DateInput v-model="from" data-testid="date-filter-from"/>
        </label>
        <label class="block text-xs">
          <span class="text-(--text-muted)">{{ texts.before }}</span>
          <DateInput v-model="before" data-testid="date-filter-before"/>
        </label>
      </div>
    </div>

    <div class="max-h-64 overflow-y-auto rounded border border-bg-light-accent p-2 dark:border-bg-dark-accent">
      <DateFilterTree v-model="prefixes" :values="values"/>
    </div>
  </div>
</template>
