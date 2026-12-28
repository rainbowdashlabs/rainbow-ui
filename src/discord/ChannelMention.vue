<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import AppIcon from '../components/icon/AppIcon.vue'
import MentionChip from './MentionChip.vue'
import {CHANNEL_ICONS} from './channelTree'
import type {DiscordChannel} from './types'

/** A channel mention with the icon of its kind, by its name or by the raw id. */
const props = defineProps<{
  id: string
  channel?: DiscordChannel | null
}>()

const icon = computed(() => CHANNEL_ICONS[props.channel?.kind ?? 'TEXT'])
</script>

<template>
  <MentionChip :title="id">
    <AppIcon :icon="icon" aria-hidden="true" class="mr-0.5 h-3 w-3"/>{{ channel?.name ?? id }}
  </MentionChip>
</template>
