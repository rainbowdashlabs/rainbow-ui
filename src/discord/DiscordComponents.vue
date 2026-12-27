<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import DiscordComponent from './DiscordComponent.vue'
import type {MentionContext, TopLevelComponent} from './types'

/**
 * A Components V2 message: its top-level components one below the other, each drawn by
 * {@link DiscordComponent}.
 */
defineProps<{
  components: readonly TopLevelComponent[]
  mentions?: MentionContext
  /** Text of a file placeholder; the kit's text when left out. */
  fileLabel?: string
  /** Text of a spoiler's cover; the kit's text when left out. */
  spoilerLabel?: string
}>()
</script>

<template>
  <div class="flex flex-col gap-2" data-testid="discord-components">
    <DiscordComponent v-for="(component, index) in components" :key="index" :component="component" :file-label="fileLabel" :mentions="mentions" :spoiler-label="spoilerLabel"/>
  </div>
</template>
