<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import type {DiscordGuild} from './types'

/** A guild's icon, or its initials on a tinted disc where it has none, as Discord draws them. */
const props = withDefaults(defineProps<{
  guild: DiscordGuild
  /** Size as a Tailwind size class. */
  sizeClass?: string
}>(), {sizeClass: 'h-8 w-8'})

const initials = computed(() => props.guild.name.split(/\s+/).filter(Boolean).slice(0, 3).map(word => [...word][0]).join(''))
</script>

<template>
  <img v-if="guild.iconUrl" :class="sizeClass" :src="guild.iconUrl" alt="" class="shrink-0 rounded-full object-cover"/>
  <span v-else :class="sizeClass" aria-hidden="true" class="flex shrink-0 items-center justify-center rounded-full bg-[#5865f2]/15 text-xs font-semibold text-[#5865f2]">{{ initials }}</span>
</template>
