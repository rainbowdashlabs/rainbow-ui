<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import type {AcceptableValue} from 'reka-ui'
import {computed, ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import SecondaryButton from '../components/button/SecondaryButton.vue'
import AppIcon from '../components/icon/AppIcon.vue'
import DropdownListbox from '../components/input/select/dropdown/DropdownListbox.vue'
import DropdownOption from '../components/input/select/dropdown/DropdownOption.vue'
import DropdownPanel from '../components/input/select/dropdown/DropdownPanel.vue'
import DropdownSearch from '../components/input/select/dropdown/DropdownSearch.vue'
import {colorOf, type DiscordRole} from './types'

/**
 * A role picked from a guild's roles, highest first as Discord lists them, each in its colour.
 *
 * <p>Roles at or above `abovePosition` are shown but cannot be picked, for a bot that may only hand
 * out roles below its own; roles an integration manages never can. An id that is none of the roles
 * is shown as the raw id, so a deleted role stays visible rather than looking unset.
 */
const props = defineProps<{
  roles: readonly DiscordRole[]
  /** Roles at or above this position cannot be picked. */
  abovePosition?: number | null
  disabled?: boolean
  /** Offers a line that clears the choice. */
  clearable?: boolean
  placeholder?: string
  searchPlaceholder?: string
  clearLabel?: string
  noResultsLabel?: string
  /** Shown for a picked id that is not among `roles`; the kit's text when left out. */
  unknownLabel?: string
}>()

const roleId = defineModel<string>({required: true})

const {t} = useI18n()
const open = ref(false)
const search = ref('')

watch(open, isOpen => {
  if (!isOpen) search.value = ''
})

const ordered = computed(() => [...props.roles].sort((left, right) => right.position - left.position))
const shown = computed(() => {
  const query = search.value.trim().toLowerCase()
  return query ? ordered.value.filter(role => role.name.toLowerCase().includes(query)) : ordered.value
})
const selected = computed(() => props.roles.find(role => role.id === roleId.value) ?? null)

function locked(role: DiscordRole): boolean {
  return !!role.managed || (props.abovePosition != null && role.position >= props.abovePosition)
}

function pick(value: AcceptableValue | AcceptableValue[] | undefined) {
  roleId.value = String(value ?? '')
  open.value = false
}
</script>

<template>
  <div class="inline-block">
    <DropdownPanel v-model:open="open">
      <template #trigger>
        <SecondaryButton :disabled="disabled" aria-haspopup="listbox" data-testid="role-select-trigger">
          <template v-if="selected">
            <span :style="{backgroundColor: colorOf(selected.color) ?? 'var(--text-muted)'}" aria-hidden="true" class="h-3 w-3 shrink-0 rounded-full"/>
            <span :style="{color: colorOf(selected.color) ?? undefined}" class="truncate">{{ selected.name }}</span>
          </template>
          <template v-else-if="roleId">
            <span class="truncate">{{ unknownLabel ?? t('rui.discord.unknownRole') }}</span>
            <span class="font-mono text-[11px] text-(--text-muted)">{{ roleId }}</span>
          </template>
          <span v-else class="text-(--text-muted)">{{ placeholder ?? t('rui.discord.chooseRole') }}</span>
          <AppIcon :class="['ml-1.5 h-3 w-3 transition-transform duration-150', open ? 'rotate-180' : '']" :icon="['fas', 'chevron-down']"/>
        </SecondaryButton>
      </template>
      <DropdownListbox :label="placeholder ?? t('rui.discord.chooseRole')" :model-value="roleId" @update:model-value="pick">
        <template #head>
          <button
              v-if="clearable && roleId"
              class="flex w-full cursor-pointer items-center gap-2 border-b border-(--border) px-3 py-2 text-left text-sm text-error transition-colors hover:bg-error/5"
              type="button"
              @click="pick('')"
          >
            <AppIcon :icon="['fas', 'xmark']" class="h-4 w-4"/>
            <span>{{ clearLabel ?? t('rui.dropdown.clear') }}</span>
          </button>
          <DropdownSearch v-model="search" :placeholder="searchPlaceholder ?? t('rui.dropdown.search')"/>
        </template>
        <DropdownOption v-for="role in shown" :key="role.id" :data-testid="`role-${role.id}`" :disabled="locked(role)" :value="role.id">
          <span :style="{backgroundColor: colorOf(role.color) ?? 'var(--text-muted)'}" aria-hidden="true" class="h-3 w-3 shrink-0 rounded-full"/>
          <span :style="{color: colorOf(role.color) ?? undefined}" class="truncate">{{ role.name }}</span>
          <AppIcon v-if="role.id === roleId" :icon="['fas', 'check']" class="ml-auto h-3 w-3 text-primary"/>
          <AppIcon v-else-if="locked(role)" :icon="['fas', 'lock']" class="ml-auto h-3 w-3 text-(--text-muted)"/>
        </DropdownOption>
        <p v-if="!shown.length" class="px-3 py-2 text-sm text-(--text-muted)">{{ noResultsLabel ?? t('rui.dropdown.noResults') }}</p>
      </DropdownListbox>
    </DropdownPanel>
  </div>
</template>
