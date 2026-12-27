<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {useI18n} from 'vue-i18n'
import IconButton from '../button/IconButton.vue'

/**
 * The bar across the top of a page, carrying what the page is called and the app's own controls
 * in its slot, with the button that opens the sidebar on a narrow screen.
 *
 * <p>The heading is shown and hidden rather than added and removed. A page sets its heading after
 * the frame around it was drawn, so on a page the server renders the two ends disagree on whether
 * it is there; removing the element would make that a disagreement about the shape of the document,
 * which the browser settles by rebuilding the part it disagrees about. Kept in place, the same
 * disagreement is only a word to fill in.
 */
defineProps<{
  title?: string
  subtitle?: string
  /** Whether the button opening the sidebar is offered. */
  menu?: boolean
  /** Accessible label of the button opening the sidebar; the kit's text when left out. */
  menuLabel?: string
}>()

defineEmits<{
  toggleSidebar: []
}>()

const {t} = useI18n()
</script>

<template>
  <header class="sticky top-0 z-20 flex min-h-14 items-center gap-4 border-b border-(--border) bg-(--bg) px-4 py-2 sm:py-0 lg:pl-8">
    <IconButton
        v-if="menu"
        :icon="['fas', 'bars']"
        :label="menuLabel ?? t('rui.shell.openMenu')"
        class="text-(--text) hover:bg-(--bg-accent) lg:hidden"
        @click="$emit('toggleSidebar')"
    />

    <div v-show="title" class="flex min-w-0 flex-col justify-center">
      <span class="truncate text-base font-semibold">{{ title }}</span>
      <span v-show="subtitle" class="line-clamp-2 text-xs text-(--text-muted) sm:truncate">{{ subtitle }}</span>
    </div>

    <div class="flex-1"/>

    <div class="flex items-center gap-2">
      <slot/>
    </div>
  </header>
</template>
