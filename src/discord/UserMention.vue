<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import MentionChip from './MentionChip.vue'
import {colorOf, type DiscordUser} from './types'

/** A user mention, by the name the app knows for the user or by the raw id. */
const props = defineProps<{
  id: string
  user?: DiscordUser | null
}>()

const name = computed(() => props.user?.name ?? props.id)
</script>

<template>
  <MentionChip :color="colorOf(user?.color)" :title="id">@{{ name }}</MentionChip>
</template>
