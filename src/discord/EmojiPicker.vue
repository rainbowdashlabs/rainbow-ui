<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed, ref, shallowRef, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import BareButton from '../components/button/BareButton.vue'
import Popover from '../components/feedback/Popover.vue'
import AppIcon from '../components/icon/AppIcon.vue'
import {BORDERED_INPUT_CLASSES} from '../components/input/inputClasses'
import {customEmojiUrl, isCustomEmoji, loadUnicodeEmoji, matchesEmoji, type EmojiGroup} from './emojiData'
import type {DiscordEmoji} from './types'

/**
 * An emoji picked from a guild's own emoji and the unicode ones, grouped as Discord groups them and
 * searchable by name in the interface language.
 *
 * <p>The value is the unicode character, or the id of a guild emoji. The unicode list loads the
 * first time the picker opens, and again on the next opening where that failed.
 */
const props = defineProps<{
  /** The guild's own emoji, offered first. */
  guildEmojis?: readonly DiscordEmoji[]
  disabled?: boolean
  /** Accessible label of the button; the kit's text when left out. */
  label?: string
  searchPlaceholder?: string
  /** Heading of the guild's own emoji; the kit's text when left out. */
  guildLabel?: string
  noResultsLabel?: string
  loadingLabel?: string
  /** Shown where the unicode emoji could not be loaded; the kit's text when left out. */
  failedLabel?: string
}>()

const emoji = defineModel<string>({required: true})

const {t, locale} = useI18n()
const groups = shallowRef<EmojiGroup[]>([])
const loading = ref(false)
const failed = ref(false)
const search = ref('')
const activeGroup = ref<'guild' | number>('guild')

const GROUP_ICONS: Record<string, [string, string]> = {
  'smileys-emotion': ['fas', 'face-smile'],
  'people-body': ['fas', 'hand'],
  'animals-nature': ['fas', 'leaf'],
  'food-drink': ['fas', 'utensils'],
  'travel-places': ['fas', 'plane'],
  'activities': ['fas', 'futbol'],
  'objects': ['fas', 'lightbulb'],
  'symbols': ['fas', 'heart'],
  'flags': ['fas', 'flag'],
}

const guild = computed(() => props.guildEmojis ?? [])
const shownLabel = computed(() => props.label ?? t('rui.discord.chooseEmoji'))
const pickedGuildEmoji = computed(() => isCustomEmoji(emoji.value) ? guild.value.find(entry => entry.id === emoji.value) ?? {id: emoji.value} : null)

const query = computed(() => search.value.trim())
const foundGuild = computed(() => query.value ? guild.value.filter(entry => matchesEmoji({label: entry.name}, query.value)) : guild.value)
const foundUnicode = computed(() => query.value
    ? groups.value.flatMap(group => group.emoji.filter(entry => matchesEmoji(entry, query.value))).slice(0, 200)
    : groups.value.find(group => group.id === activeGroup.value)?.emoji ?? [])
const showGuild = computed(() => foundGuild.value.length > 0 && (!!query.value || activeGroup.value === 'guild'))

async function load() {
  if (groups.value.length || loading.value) return
  const wanted = locale.value
  loading.value = true
  failed.value = false
  try {
    const loaded = await loadUnicodeEmoji(wanted)
    if (wanted !== locale.value) return
    groups.value = loaded
    if (!guild.value.length && activeGroup.value === 'guild') activeGroup.value = groups.value[0]?.id ?? 'guild'
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

watch(locale, () => {
  const shown = groups.value.length > 0
  groups.value = []
  if (shown) void load()
})

function pick(value: string, close: () => void) {
  emoji.value = value
  search.value = ''
  close()
}
</script>

<template>
  <Popover :label="shownLabel" align="start" class="inline-block" role="dialog" test-id="emoji-picker">
    <template #trigger="{toggle, triggerAttrs}">
      <BareButton
          :aria-label="shownLabel"
          :disabled="disabled"
          class="flex h-10 w-10 items-center justify-center rounded-theme border border-(--border) text-xl hover:bg-(--bg-accent)"
          data-testid="emoji-picker-trigger"
          v-bind="triggerAttrs"
          @click.stop="toggle(); load()"
      >
        <img v-if="pickedGuildEmoji" :src="customEmojiUrl(pickedGuildEmoji)" alt="" class="h-6 w-6 object-contain"/>
        <span v-else-if="emoji">{{ emoji }}</span>
        <AppIcon v-else :icon="['fas', 'face-smile']" aria-hidden="true" class="h-5 w-5 text-(--text-muted)"/>
      </BareButton>
    </template>
    <template #default="{close}">
      <div class="flex w-80 flex-col">
        <div class="border-b border-(--border) p-2">
          <input
              v-model="search"
              :class="[BORDERED_INPUT_CLASSES, 'w-full py-1 text-sm']"
              :placeholder="searchPlaceholder ?? t('rui.dropdown.search')"
              data-testid="emoji-search"
              type="search"
          />
        </div>
        <div v-if="!query" class="flex gap-0.5 border-b border-(--border) px-1 py-1" role="tablist">
          <BareButton
              v-if="guild.length"
              :aria-label="guildLabel ?? t('rui.discord.guildEmojis')"
              :aria-selected="activeGroup === 'guild'"
              :class="activeGroup === 'guild' ? 'bg-(--bg-accent) text-(--text)' : 'text-(--text-muted)'"
              class="flex h-7 w-7 items-center justify-center rounded"
              role="tab"
              @click="activeGroup = 'guild'"
          >
            <AppIcon :icon="['fas', 'server']" aria-hidden="true" class="h-3.5 w-3.5"/>
          </BareButton>
          <BareButton
              v-for="group in groups"
              :key="group.id"
              :aria-label="group.label"
              :aria-selected="activeGroup === group.id"
              :class="activeGroup === group.id ? 'bg-(--bg-accent) text-(--text)' : 'text-(--text-muted)'"
              :data-testid="`emoji-group-${group.key}`"
              class="flex h-7 w-7 items-center justify-center rounded"
              role="tab"
              @click="activeGroup = group.id"
          >
            <AppIcon :icon="GROUP_ICONS[group.key] ?? ['fas', 'face-smile']" aria-hidden="true" class="h-3.5 w-3.5"/>
          </BareButton>
        </div>
        <div class="h-64 overflow-y-auto p-2">
          <template v-if="showGuild">
            <p class="mb-1 text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">{{ guildLabel ?? t('rui.discord.guildEmojis') }}</p>
            <div class="mb-2 grid grid-cols-8 gap-0.5">
              <BareButton
                  v-for="entry in foundGuild"
                  :key="entry.id"
                  :aria-label="`:${entry.name}:`"
                  :data-testid="`emoji-${entry.id}`"
                  :title="`:${entry.name}:`"
                  class="flex h-8 w-8 items-center justify-center rounded hover:bg-(--bg-accent)"
                  @click="pick(entry.id, close)"
              >
                <img :src="customEmojiUrl(entry)" alt="" class="h-6 w-6 object-contain" loading="lazy"/>
              </BareButton>
            </div>
          </template>
          <div v-if="foundUnicode.length" class="grid grid-cols-8 gap-0.5">
            <BareButton
                v-for="entry in foundUnicode"
                :key="entry.unicode"
                :aria-label="entry.label"
                :title="entry.label"
                class="flex h-8 w-8 items-center justify-center rounded text-xl hover:bg-(--bg-accent)"
                @click="pick(entry.unicode, close)"
            >
              {{ entry.unicode }}
            </BareButton>
          </div>
          <p v-if="loading" class="py-4 text-center text-sm text-(--text-muted)">{{ loadingLabel ?? t('rui.common.loading') }}</p>
          <p v-else-if="failed" class="py-4 text-center text-sm text-error" data-testid="emoji-failed">{{ failedLabel ?? t('rui.discord.emojiFailed') }}</p>
          <p v-else-if="!foundUnicode.length && !showGuild" class="py-4 text-center text-sm text-(--text-muted)">{{ noResultsLabel ?? t('rui.dropdown.noResults') }}</p>
        </div>
      </div>
    </template>
  </Popover>
</template>
