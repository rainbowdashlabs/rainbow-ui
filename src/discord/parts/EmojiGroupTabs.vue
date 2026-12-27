<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import BareButton from '../../components/button/BareButton.vue'
import AppIcon from '../../components/icon/AppIcon.vue'
import type {EmojiGroup} from '../emojiData'

/** The tabs of an emoji picker: the guild's own emoji where it has any, then each unicode group. */
defineProps<{
  groups: readonly EmojiGroup[]
  /** Whether the guild has emoji of its own, which get the first tab. */
  withGuild: boolean
  guildLabel: string
}>()

const active = defineModel<'guild' | number>({required: true})

const GROUP_ICONS: Readonly<Record<string, [string, string]>> = {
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
</script>

<template>
  <div class="flex gap-0.5 border-b border-(--border) px-1 py-1" role="tablist">
    <BareButton
        v-if="withGuild"
        :aria-label="guildLabel"
        :aria-selected="active === 'guild'"
        :class="active === 'guild' ? 'bg-(--bg-accent) text-(--text)' : 'text-(--text-muted)'"
        class="flex h-7 w-7 items-center justify-center rounded"
        role="tab"
        @click="active = 'guild'"
    >
      <AppIcon :icon="['fas', 'server']" aria-hidden="true" class="h-3.5 w-3.5"/>
    </BareButton>
    <BareButton
        v-for="group in groups"
        :key="group.id"
        :aria-label="group.label"
        :aria-selected="active === group.id"
        :class="active === group.id ? 'bg-(--bg-accent) text-(--text)' : 'text-(--text-muted)'"
        :data-testid="`emoji-group-${group.key}`"
        class="flex h-7 w-7 items-center justify-center rounded"
        role="tab"
        @click="active = group.id"
    >
      <AppIcon :icon="GROUP_ICONS[group.key] ?? ['fas', 'face-smile']" aria-hidden="true" class="h-3.5 w-3.5"/>
    </BareButton>
  </div>
</template>
