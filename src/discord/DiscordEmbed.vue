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
import DiscordMarkdown from './DiscordMarkdown.vue'
import {colorOf, type Embed, type EmbedField, type MentionContext} from './types'

/**
 * An embed as Discord draws it: the colour bar, author, title with its link, description, fields
 * three to a row where inline, image, thumbnail, footer and timestamp. Pictures load from the
 * addresses the embed holds, and title and author link to theirs, each only where it is a web address.
 */
const props = defineProps<{
  embed: Embed
  mentions?: MentionContext
  /** Accessible label of a closed spoiler; the kit's text when left out. */
  spoilerLabel?: string
}>()

const {locale} = useI18n()
const hydrated = useHydrated()

const titleUrl = computed(() => safeExternalUrl(props.embed.url))
const authorUrl = computed(() => safeExternalUrl(props.embed.author?.url))

const COLUMNS: Record<number, string> = {2: 'grid-cols-2', 3: 'grid-cols-3'}

const bar = computed(() => colorOf(props.embed.color) ?? 'var(--border)')

/** The fields in rows: an inline field shares its row with up to two more inline ones. */
const rows = computed(() => {
  const result: EmbedField[][] = []
  for (const field of props.embed.fields ?? []) {
    const last = result.at(-1)
    if (field.inline && last && last.length < 3 && last.every(other => other.inline)) last.push(field)
    else result.push([field])
  }
  return result
})

const stamp = computed(() => {
  if (!props.embed.timestamp || !hydrated.value) return null
  const moment = new Date(props.embed.timestamp)
  return Number.isNaN(moment.getTime()) ? null : moment.toLocaleString(locale.value, {dateStyle: 'short', timeStyle: 'short'})
})
</script>

<template>
  <div :style="{borderLeftColor: bar}" class="grid max-w-[520px] gap-2 rounded border-l-4 bg-(--bg-accent) p-3 text-sm" data-testid="discord-embed">
    <div class="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
      <div class="flex min-w-0 flex-col gap-2">
        <div v-if="embed.author?.name" class="flex items-center gap-2 text-xs font-semibold">
          <img v-if="safeExternalUrl(embed.author.icon_url)" :src="safeExternalUrl(embed.author.icon_url)" alt="" class="h-6 w-6 rounded-full object-cover"/>
          <a v-if="authorUrl" :href="authorUrl" class="hover:underline" rel="external noopener noreferrer" target="_blank">{{ embed.author.name }}</a>
          <span v-else>{{ embed.author.name }}</span>
        </div>
        <div v-if="embed.title" class="font-semibold">
          <a v-if="titleUrl" :href="titleUrl" class="text-(--link) hover:underline" rel="external noopener noreferrer" target="_blank">
            <DiscordMarkdown :spoiler-label="spoilerLabel" :content="embed.title" :links="false" :mentions="mentions" inline/>
          </a>
          <DiscordMarkdown v-else :spoiler-label="spoilerLabel" :content="embed.title" :mentions="mentions" inline/>
        </div>
        <DiscordMarkdown v-if="embed.description" :spoiler-label="spoilerLabel" :content="embed.description" :mentions="mentions"/>
        <div v-for="(row, index) in rows" :key="index" class="grid gap-2" data-testid="embed-field-row" :class="COLUMNS[row.length]">
          <div v-for="(field, column) in row" :key="column" class="min-w-0">
            <div class="font-semibold"><DiscordMarkdown :spoiler-label="spoilerLabel" :content="field.name" :mentions="mentions" inline/></div>
            <DiscordMarkdown :spoiler-label="spoilerLabel" :content="field.value" :mentions="mentions"/>
          </div>
        </div>
      </div>
      <img v-if="safeExternalUrl(embed.thumbnail?.url)" :src="safeExternalUrl(embed.thumbnail?.url)" alt="" class="h-20 w-20 rounded object-cover"/>
    </div>
    <img v-if="safeExternalUrl(embed.image?.url)" :src="safeExternalUrl(embed.image?.url)" alt="" class="max-h-80 w-full rounded object-contain"/>
    <div v-if="embed.footer?.text || stamp" class="flex items-center gap-2 text-xs text-(--text-muted)">
      <img v-if="safeExternalUrl(embed.footer?.icon_url)" :src="safeExternalUrl(embed.footer?.icon_url)" alt="" class="h-5 w-5 rounded-full object-cover"/>
      <span v-if="embed.footer?.text">{{ embed.footer.text }}</span>
      <span v-if="embed.footer?.text && stamp" aria-hidden="true">•</span>
      <time v-if="stamp" :datetime="embed.timestamp">{{ stamp }}</time>
    </div>
  </div>
</template>
