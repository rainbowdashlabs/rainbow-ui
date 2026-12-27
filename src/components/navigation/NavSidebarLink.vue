<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import AppIcon from '../icon/AppIcon.vue'
import CountBadge from '../badge/CountBadge.vue'
import BaseLink from './BaseLink.vue'
import type {NavLink} from './navigation'

/**
 * One page in a {@link NavSidebar}: its icon, its label and a count. Shrunk to its icon, the label
 * stays as the link's accessible name and title.
 */
defineProps<{
  link: NavLink
  active: boolean
  collapsed?: boolean
  /** Indents a page that belongs to a group. */
  nested?: boolean
}>()

defineEmits<{
  navigate: []
}>()
</script>

<template>
  <BaseLink
      :aria-current="active ? 'page' : undefined"
      :aria-label="collapsed ? link.label : undefined"
      :class="[
        active ? 'bg-(--bg) font-semibold text-primary' : 'text-(--text) hover:bg-(--bg)',
        collapsed ? 'lg:justify-center lg:px-2' : '',
        nested && !collapsed ? 'pl-9' : '',
      ]"
      :title="collapsed ? link.label : undefined"
      :to="link.to"
      class="rui-row-link flex items-center gap-3 rounded-theme px-3 py-2 text-sm no-underline hover:no-underline"
      :data-testid="`nav-${link.key}`"
      @click="$emit('navigate')"
  >
    <AppIcon v-if="link.icon" :icon="link.icon" aria-hidden="true" class="h-4 w-4 shrink-0"/>
    <span :class="collapsed ? 'lg:hidden' : ''" class="min-w-0 flex-1 truncate">{{ link.label }}</span>
    <CountBadge v-if="link.badge" :class="collapsed ? 'lg:hidden' : ''" :count="link.badge"/>
  </BaseLink>
</template>
