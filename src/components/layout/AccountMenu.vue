<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import BareButton from '../button/BareButton.vue'
import DropdownMenuItem from '../button/DropdownMenuItem.vue'
import Popover from '../feedback/Popover.vue'
import AppIcon from '../icon/AppIcon.vue'

/**
 * The signed-in reader's menu in the header: their picture and name, opening the entries the app
 * puts in its slot, and signing out where the app listens for `logout`.
 */
const props = defineProps<{
  name: string
  /** The reader's picture; their initial where there is none. */
  avatarUrl?: string | null
  /** Accessible label of the menu button; the kit's text when left out. */
  label?: string
  /** Text of the sign-out entry; the kit's text when left out. */
  logoutLabel?: string
  /** Offers the sign-out entry. */
  logout?: boolean
}>()

const emit = defineEmits<{
  logout: []
}>()

const {t} = useI18n()
const shownLabel = computed(() => props.label ?? t('rui.shell.account'))
const initial = computed(() => props.name.trim().charAt(0).toUpperCase())
</script>

<template>
  <Popover :label="shownLabel" class="inline-block" role="menu" test-id="account-menu">
    <template #trigger="{toggle, triggerAttrs}">
      <BareButton
          :aria-label="shownLabel"
          class="flex items-center gap-2 rounded-theme px-2 py-1 text-sm hover:bg-(--bg-accent)"
          data-testid="account-menu-trigger"
          v-bind="triggerAttrs"
          @click.stop="toggle"
      >
        <img v-if="avatarUrl" :src="avatarUrl" alt="" class="h-7 w-7 rounded-full object-cover"/>
        <span v-else aria-hidden="true" class="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-text">{{ initial }}</span>
        <span class="hidden max-w-40 truncate sm:inline">{{ name }}</span>
        <AppIcon :icon="['fas', 'chevron-down']" aria-hidden="true" class="h-3 w-3 text-(--text-muted)"/>
      </BareButton>
    </template>
    <template #default="{close}">
      <slot :close="close"/>
      <DropdownMenuItem v-if="logout" :icon="['fas', 'right-from-bracket']" data-testid="account-logout" @click="close(); emit('logout')">
        {{ logoutLabel ?? t('rui.shell.logout') }}
      </DropdownMenuItem>
    </template>
  </Popover>
</template>
