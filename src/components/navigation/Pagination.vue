<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import BareButton from '../button/BareButton.vue'
import IconButton from '../button/IconButton.vue'
import {pageWindow} from './pageWindow'

/**
 * The page numbers below a list that comes a page at a time, with buttons to the previous and next
 * page and, where `total` is given, which entries the page shows. Nothing is drawn for a list of one
 * page without a total.
 */
const page = defineModel<number>({required: true})

const props = defineProps<{
  pageCount: number
  /** Entries in the whole list, for the line showing which ones are on this page. */
  total?: number
  /** Entries per page, needed with `total`. */
  pageSize?: number
  disabled?: boolean
  /** Accessible label of the navigation; the kit's text when left out. */
  label?: string
  /** Accessible label of the previous-page button; the kit's text when left out. */
  previousLabel?: string
  /** Accessible label of the next-page button; the kit's text when left out. */
  nextLabel?: string
  /** Accessible label of a page's button; the kit's text when left out. */
  pageLabel?: (page: number) => string
  /** The line that shows which entries are on screen; the kit's text when left out. */
  rangeLabel?: (from: number, to: number, total: number) => string
}>()

const {t} = useI18n()

const slots = computed(() => pageWindow(page.value, Math.max(1, props.pageCount)))

const range = computed(() => {
  if (props.total === undefined || !props.pageSize) return null
  if (props.total === 0) return null
  const from = (page.value - 1) * props.pageSize + 1
  const to = Math.min(props.total, page.value * props.pageSize)
  return props.rangeLabel?.(from, to, props.total) ?? t('rui.pagination.range', {from, to, total: props.total})
})

function go(target: number) {
  if (props.disabled || target < 1 || target > props.pageCount || target === page.value) return
  page.value = target
}
</script>

<template>
  <nav
      v-if="pageCount > 1 || range"
      :aria-label="label ?? t('rui.pagination.label')"
      class="flex flex-wrap items-center justify-between gap-3 text-sm"
      data-testid="pagination"
  >
    <span v-if="range" class="text-(--text-muted)" data-testid="pagination-range">{{ range }}</span>
    <div v-if="pageCount > 1" class="ml-auto flex items-center gap-1">
      <IconButton
          :disabled="disabled || page <= 1"
          :icon="['fas', 'chevron-left']"
          :label="previousLabel ?? t('rui.pagination.previous')"
          @click="go(page - 1)"
      />
      <template v-for="slot in slots" :key="slot.kind === 'page' ? slot.page : slot.key">
        <BareButton
            v-if="slot.kind === 'page'"
            :aria-current="slot.page === page ? 'page' : undefined"
            :aria-label="pageLabel?.(slot.page) ?? t('rui.pagination.page', {page: slot.page})"
            :class="slot.page === page ? 'bg-primary text-primary-text' : 'hover:bg-(--bg-accent)'"
            :disabled="disabled"
            class="min-w-8 rounded-theme px-2 py-1 tabular-nums"
            :data-testid="`page-${slot.page}`"
            @click="go(slot.page)"
        >
          {{ slot.page }}
        </BareButton>
        <span v-else aria-hidden="true" class="px-1 text-(--text-muted)">…</span>
      </template>
      <IconButton
          :disabled="disabled || page >= pageCount"
          :icon="['fas', 'chevron-right']"
          :label="nextLabel ?? t('rui.pagination.next')"
          @click="go(page + 1)"
      />
    </div>
  </nav>
</template>
