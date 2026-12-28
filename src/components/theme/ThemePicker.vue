<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import BareButton from '../button/BareButton.vue'
import {useTheme} from '../../composables/useTheme'
import {themeColors} from '../../theme/policy'
import {themeDefinition} from '../../theme/themes'

/**
 * The themes the policy offers as a grid of swatches, the active one checked.
 */
const props = defineProps<{
  /** Accessible label of the group; the kit's text when left out. */
  label?: string
}>()

const {t, te} = useI18n()
const {activeTheme, offeredThemes, customColors, setTheme} = useTheme()

const entries = computed(() => offeredThemes.value.map(key => {
  const colors = themeColors(key, customColors.value).light
  const nameKey = `rui.theme.names.${key}`
  return {
    key,
    name: te(nameKey) ? t(nameKey) : themeDefinition(key)?.label ?? key,
    swatches: [colors.primary, colors.secondary, colors.success, colors.error],
  }
}))
</script>

<template>
  <div
    :aria-label="props.label ?? t('rui.theme.theme')"
    class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
    role="radiogroup"
  >
    <BareButton
      v-for="entry in entries"
      :key="entry.key"
      :aria-checked="activeTheme === entry.key"
      :class="activeTheme === entry.key
        ? 'border-primary ring-2 ring-primary'
        : 'border-(--border) hover:border-primary/50'"
      class="flex flex-col items-center gap-2 rounded-theme border-2 bg-(--bg) p-3 transition-all duration-150 hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary"
      role="radio"
      @click="setTheme(entry.key)"
    >
      <span class="flex gap-1.5" aria-hidden="true">
        <span
          v-for="(swatch, index) in entry.swatches"
          :key="index"
          :style="{backgroundColor: swatch}"
          class="h-5 w-5 rounded-full border border-black/10"
        />
      </span>
      <span class="text-center text-sm font-medium text-(--text)">{{ entry.name }}</span>
    </BareButton>
  </div>
</template>
