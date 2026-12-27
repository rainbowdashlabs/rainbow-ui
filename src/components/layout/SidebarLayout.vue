<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {useEventListener} from '@vueuse/core'
import {computed, onMounted, provide, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import IconButton from '../button/IconButton.vue'
import AppFooter from './AppFooter.vue'
import AppHeader from './AppHeader.vue'
import {useBreakpoint} from '../../composables/useBreakpoint'
import {useHydrated} from '../../composables/useHydrated'
import {readComfort, writeComfort} from '../../util/comfortStorage'
import {createShellState, SHELL_STATE} from './shell'

/**
 * The frame of every page inside an app: a sidebar, a header, the page and a footer.
 *
 * <p>From the `lg` width up the sidebar stands beside the page and can shrink to its icons; below it
 * is a drawer that slides in over the page with a backdrop that closes it. The drawer slides with a
 * plain `transform` rather than Tailwind's translate utilities, which set the newer `translate`
 * property that older tablet browsers do not know. A closed drawer is inert, so its links leave the
 * tab order, and Escape closes an open one.
 *
 * <p>Whether the reader shrank the sidebar is kept as a comfort value (see `setComfortStorage`) and
 * read once the page runs in the browser, so the server always draws it full and the two agree
 * while the page hydrates.
 *
 * <p>The page's heading comes from the {@link ViewContent} inside, or from `title` where no page
 * sets one.
 */
const props = withDefaults(defineProps<{
  title?: string
  subtitle?: string
  /** Whether a wide screen can shrink the sidebar to its icons. */
  collapsible?: boolean
  /** Accessible label of the button that shrinks the sidebar; the kit's text when left out. */
  collapseLabel?: string
  /** Accessible label of the button that widens the sidebar; the kit's text when left out. */
  expandLabel?: string
}>(), {
  title: undefined,
  subtitle: undefined,
  collapsible: true,
  collapseLabel: undefined,
  expandLabel: undefined,
})

const STORAGE_KEY = 'rui_sidebar_collapsed'

const {t} = useI18n()
const open = ref(false)
const collapsed = ref(false)
const shell = createShellState(collapsed)
provide(SHELL_STATE, shell)

onMounted(() => {
  collapsed.value = props.collapsible && readComfort(STORAGE_KEY) === 'true'
})

function toggleCollapsed() {
  collapsed.value = !collapsed.value
  writeComfort(STORAGE_KEY, String(collapsed.value))
}

const hydrated = useHydrated()
const {isDesktop} = useBreakpoint()
const drawerHidden = computed(() => hydrated.value && !isDesktop.value && !open.value)

function close() {
  open.value = false
}

useEventListener(globalThis.document, 'keydown', (event: KeyboardEvent) => {
  if (open.value && event.key === 'Escape') close()
})
</script>

<template>
  <div class="flex min-h-screen">
    <div v-if="open" aria-hidden="true" class="fixed inset-0 z-30 bg-black/50 lg:hidden" role="presentation" @click="close"/>

    <aside
        :class="[open ? 'rui-sidebar-open' : '', collapsed ? 'lg:w-16' : 'lg:w-64']"
        class="rui-sidebar fixed left-0 top-0 z-40 flex h-full w-64 shrink-0 flex-col overflow-hidden border-r border-(--border) bg-(--bg-accent) transition-[transform,width] duration-300 ease-in-out lg:sticky lg:top-0 lg:z-auto lg:h-screen"
        :inert="drawerHidden"
        data-testid="sidebar"
    >
      <div :class="collapsed ? 'lg:justify-center lg:px-2' : ''" class="flex min-h-14 shrink-0 items-center gap-3 border-b border-(--border) px-4 py-2">
        <slot :collapsed="collapsed" name="brand"/>
      </div>
      <nav class="flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden p-3">
        <slot :close="close" :collapsed="collapsed" name="sidebar"/>
      </nav>
      <div v-if="$slots['sidebar-foot']" class="shrink-0 border-t border-(--border) p-3">
        <slot :collapsed="collapsed" name="sidebar-foot"/>
      </div>
      <div v-if="collapsible" class="hidden shrink-0 justify-end border-t border-(--border) p-2 lg:flex">
        <IconButton
            :icon="collapsed ? ['fas', 'angles-right'] : ['fas', 'angles-left']"
            :label="collapsed ? (expandLabel ?? t('rui.shell.expandSidebar')) : (collapseLabel ?? t('rui.shell.collapseSidebar'))"
            class="text-(--text-muted) hover:bg-(--bg)"
            data-testid="sidebar-collapse"
            @click="toggleCollapsed"
        />
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <AppHeader :subtitle="shell.subtitle.value || subtitle" :title="shell.title.value || title" menu @toggle-sidebar="open = !open">
        <slot name="header"/>
      </AppHeader>
      <main class="flex-1">
        <slot/>
      </main>
      <AppFooter v-if="$slots.footer">
        <slot name="footer"/>
      </AppFooter>
    </div>
  </div>
</template>

<style scoped>
.rui-sidebar {
  transform: translateX(-100%);
}

.rui-sidebar-open {
  transform: none;
}

@media (min-width: 64rem) {
  .rui-sidebar {
    transform: none;
  }
}
</style>
