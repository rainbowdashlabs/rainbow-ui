<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {ref} from 'vue'
import {useI18n} from 'vue-i18n'

/**
 * Hides what it holds behind a spoiler until the reader opens it, as Discord does for a container
 * or a picture marked as a spoiler. While closed the content is blurred and inert, so nothing in it
 * can be read out, focused or clicked, and the cover is a button that opens it.
 */
withDefaults(defineProps<{
  /** Whether there is anything to hide; without it the content shows as it is. */
  spoiler?: boolean
  /** Text of the cover; the kit's text when left out. */
  label?: string
}>(), {spoiler: false, label: undefined})

const {t} = useI18n()
const open = ref(false)
</script>

<template>
  <div :class="spoiler && !open ? 'overflow-hidden' : ''" class="relative">
    <div v-if="spoiler && !open" aria-hidden="true" class="pointer-events-none blur-xl select-none" inert>
      <slot/>
    </div>
    <slot v-else/>
    <button
        v-if="spoiler && !open"
        class="absolute inset-0 flex items-center justify-center bg-black/40 text-xs font-semibold uppercase tracking-wider text-white"
        data-testid="spoiler-cover"
        type="button"
        @click="open = true"
    >
      <span class="rounded-full bg-black/60 px-3 py-1">{{ label ?? t('rui.discord.spoiler') }}</span>
    </button>
  </div>
</template>
