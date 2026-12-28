<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import MentionChip from './MentionChip.vue'
import {colorOf, type DiscordRole} from './types'

/** A role mention in the role's colour, by its name or by the raw id. */
const props = defineProps<{
  id: string
  role?: DiscordRole | null
}>()

const name = computed(() => props.role?.name ?? props.id)
</script>

<template>
  <MentionChip :color="colorOf(role?.color)" :title="id">@{{ name }}</MentionChip>
</template>
