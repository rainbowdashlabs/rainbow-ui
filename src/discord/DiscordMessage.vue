<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import {useHydrated} from '../composables/useHydrated'
import {safeExternalUrl} from '../util/safeUrl'
import {colorOf, type DiscordUser} from './types'

/**
 * The frame of a Discord message: the author's picture (Discord's default picture for their id where
 * they have none), name in their colour, the app tag for a
 * bot, and the time it was sent, with the message itself in the slot. Every preview sits in one.
 */
const props = defineProps<{
  author: DiscordUser
  /** When it was sent, ISO 8601; nothing is shown when left out. */
  timestamp?: string | null
  /** The tag beside a bot's name; the kit's text when left out. */
  botLabel?: string
}>()

const {t, locale} = useI18n()
const hydrated = useHydrated()

const fallbackAvatar = computed(() => {
  const index = /^\d+$/.test(props.author.id) ? Number((BigInt(props.author.id) >> 22n) % 6n) : 0
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`
})

const sent = computed(() => {
  if (!props.timestamp || !hydrated.value) return null
  const moment = new Date(props.timestamp)
  return Number.isNaN(moment.getTime()) ? null : moment.toLocaleString(locale.value, {dateStyle: 'short', timeStyle: 'short'})
})
</script>

<template>
  <div class="flex items-start gap-3 rounded px-2 py-1 text-sm">
    <img :src="safeExternalUrl(author.avatarUrl) ?? fallbackAvatar" alt="" class="mt-0.5 h-10 w-10 shrink-0 rounded-full object-cover"/>
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-baseline gap-x-2">
        <span :style="{color: colorOf(author.color) ?? undefined}" class="font-semibold">{{ author.name }}</span>
        <span v-if="author.bot" class="rounded bg-[#5865f2] px-1 py-px text-[10px] font-bold leading-tight text-white">{{ botLabel ?? t('rui.discord.bot') }}</span>
        <time v-if="sent" :datetime="timestamp ?? undefined" class="text-xs text-(--text-muted)">{{ sent }}</time>
      </div>
      <div class="flex flex-col gap-1">
        <slot/>
      </div>
    </div>
  </div>
</template>
