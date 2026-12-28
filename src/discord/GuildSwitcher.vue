<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import BareButton from '../components/button/BareButton.vue'
import Popover from '../components/feedback/Popover.vue'
import AppIcon from '../components/icon/AppIcon.vue'
import GuildIcon from './GuildIcon.vue'
import type {DiscordGuild} from './types'

/**
 * Switches between the guilds a reader can manage: the current one with its icon and what the reader
 * may do there, and a list of the others. What switching means is the app's: it receives `switch`.
 */
const props = defineProps<{
  guilds: readonly DiscordGuild[]
  disabled?: boolean
  /** The id of the guild shown now. */
  current?: string | null
  /** Accessible label and heading of the list; the kit's text when left out. */
  label?: string
  /** Shown where there is no other guild; the kit's text when left out. */
  emptyLabel?: string
  /** Shown while no guild is current; the kit's text when left out. */
  placeholder?: string
}>()

const emit = defineEmits<{
  switch: [id: string]
}>()

const {t} = useI18n()

const active = computed(() => props.guilds.find(guild => guild.id === props.current) ?? null)
const others = computed(() => props.guilds.filter(guild => guild.id !== props.current))
const shownLabel = computed(() => props.label ?? t('rui.discord.switchGuild'))

function choose(id: string, close: () => void) {
  close()
  emit('switch', id)
}
</script>

<template>
  <Popover :label="shownLabel" align="start" class="inline-block" role="menu" test-id="guild-switcher">
    <template #trigger="{toggle, triggerAttrs}">
      <BareButton
          :aria-label="active ? `${shownLabel}: ${active.name}` : shownLabel"
          :disabled="disabled"
          class="flex max-w-full items-center gap-3 rounded-theme border border-(--border) px-3 py-2 text-left text-sm hover:bg-(--bg-accent)"
          data-testid="guild-switcher-trigger"
          v-bind="triggerAttrs"
          @click.stop="toggle"
      >
        <template v-if="active">
          <GuildIcon :guild="active"/>
          <span class="flex min-w-0 flex-col">
            <span class="truncate font-medium">{{ active.name }}</span>
            <span v-if="active.accessLabel" class="text-[10px] font-semibold uppercase tracking-wider text-(--text-muted)">{{ active.accessLabel }}</span>
          </span>
        </template>
        <span v-else class="text-(--text-muted)">{{ placeholder ?? t('rui.discord.chooseGuild') }}</span>
        <AppIcon :icon="['fas', 'chevron-down']" aria-hidden="true" class="ml-auto h-3 w-3 shrink-0 text-(--text-muted)"/>
      </BareButton>
    </template>
    <template #default="{close}">
      <div class="flex max-h-72 w-72 flex-col overflow-y-auto py-1">
        <p class="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">{{ shownLabel }}</p>
        <BareButton
            v-for="guild in others"
            :key="guild.id"
            :data-testid="`guild-${guild.id}`"
            class="flex items-center gap-3 px-3 py-2 text-left text-sm hover:bg-(--bg-accent)"
            role="menuitem"
            @click="choose(guild.id, close)"
        >
          <GuildIcon :guild="guild" size-class="h-9 w-9"/>
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate font-medium">{{ guild.name }}</span>
            <span v-if="guild.accessLabel" class="text-xs text-(--text-muted)">{{ guild.accessLabel }}</span>
          </span>
        </BareButton>
        <p v-if="!others.length" class="px-3 py-4 text-center text-sm text-(--text-muted)">{{ emptyLabel ?? t('rui.discord.noOtherGuilds') }}</p>
      </div>
    </template>
  </Popover>
</template>
