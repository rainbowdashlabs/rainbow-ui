<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'

/**
 * A mention as Discord draws it: a tinted chip in the mentioned role's colour, or in the blurple
 * Discord gives users, channels and roles without one.
 */
const props = defineProps<{
  /** The colour as CSS; Discord's blurple when left out. */
  color?: string | null
}>()

const style = computed(() => {
  const color = props.color ?? 'var(--rui-mention)'
  return {color, backgroundColor: `color-mix(in srgb, ${color} 18%, transparent)`}
})
</script>

<template>
  <span :style="style" class="rounded px-0.5 font-medium [--rui-mention:#5865f2] dark:[--rui-mention:#c9cdfb]">
    <slot/>
  </span>
</template>
