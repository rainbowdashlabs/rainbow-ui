<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed, ref, watch} from 'vue'
import AppIcon from '../icon/AppIcon.vue'
import BareButton from '../button/BareButton.vue'
import NavSidebarLink from './NavSidebarLink.vue'
import {activeLinkKey, type NavEntry, type NavGroup} from './navigation'

/**
 * A sidebar declared as data: pages, and groups of pages that open in place.
 *
 * <p>The group holding the page shown opens by itself, and the most specific link to the page is
 * lit. The address comes in as `currentPath`, so the sidebar works with any router or none.
 *
 * <p>Shrunk to its icons, a group shows its pages' icons below its own and no labels; each keeps
 * its label as title and accessible name.
 */
const props = defineProps<{
  entries: NavEntry[]
  /** The address of the page shown, such as `route.path`. */
  currentPath: string
  collapsed?: boolean
}>()

const emit = defineEmits<{
  navigate: []
}>()

const active = computed(() => activeLinkKey(props.entries, props.currentPath))
const opened = ref(new Set<string>())

function holdsActive(group: NavGroup): boolean {
  return group.links.some(link => link.key === active.value)
}

watch(active, () => {
  for (const entry of props.entries) {
    if (entry.kind === 'group' && holdsActive(entry)) opened.value = new Set([...opened.value, entry.key])
  }
}, {immediate: true})

function toggle(group: NavGroup) {
  const next = new Set(opened.value)
  if (next.has(group.key)) next.delete(group.key)
  else next.add(group.key)
  opened.value = next
}

function isOpen(group: NavGroup): boolean {
  return props.collapsed || opened.value.has(group.key)
}
</script>

<template>
  <div class="flex flex-col gap-1">
    <template v-for="entry in entries" :key="entry.key">
      <NavSidebarLink
          v-if="entry.kind === 'link'"
          :active="entry.key === active"
          :collapsed="collapsed"
          :link="entry"
          @navigate="emit('navigate')"
      />
      <div v-else class="flex flex-col gap-1">
        <BareButton
            :aria-expanded="isOpen(entry)"
            :aria-label="collapsed ? entry.label : undefined"
            :class="[holdsActive(entry) ? 'text-primary' : 'text-(--text)', collapsed ? 'lg:hidden' : '']"
            class="flex w-full items-center gap-3 rounded-theme px-3 py-2 text-left text-sm hover:bg-(--bg)"
            :data-testid="`nav-group-${entry.key}`"
            @click="toggle(entry)"
        >
          <AppIcon v-if="entry.icon" :icon="entry.icon" aria-hidden="true" class="h-4 w-4 shrink-0"/>
          <span class="min-w-0 flex-1 truncate">{{ entry.label }}</span>
          <AppIcon :icon="isOpen(entry) ? ['fas', 'chevron-down'] : ['fas', 'chevron-right']" aria-hidden="true" class="h-3 w-3 text-(--text-muted)"/>
        </BareButton>
        <template v-if="isOpen(entry)">
          <NavSidebarLink
              v-for="link in entry.links"
              :key="link.key"
              :active="link.key === active"
              :collapsed="collapsed"
              :link="link"
              nested
              @navigate="emit('navigate')"
          />
        </template>
      </div>
    </template>
  </div>
</template>
