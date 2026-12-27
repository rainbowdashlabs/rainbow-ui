<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {useId} from 'vue'
import {useI18n} from 'vue-i18n'
import {useTheme} from '../../composables/useTheme'
import {DARK_MODES} from '../../theme/themes'
import ThemePicker from './ThemePicker.vue'

/**
 * Everything somebody may choose about the look: appearance, the theme when the policy offers more
 * than one, and the corners when the policy leaves them open.
 */
const props = defineProps<{
  /** Heading of the appearance choice; the kit's text when left out. */
  darkModeLabel?: string
  /** Heading of the theme choice; the kit's text when left out. */
  themeLabel?: string
  /** Heading of the corner choice; the kit's text when left out. */
  feelLabel?: string
}>()

const {t} = useI18n()
const darkModeId = useId()
const feelId = useId()
const {darkMode, activeFeel, offeredThemes, offeredFeels, setDarkMode, setFeel} = useTheme()

const segment = 'rounded-theme border px-3 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary'
const selected = 'border-primary bg-primary text-primary-text'
const unselected = 'border-(--border) text-(--text) hover:bg-(--bg-accent)'
</script>

<template>
  <div class="space-y-4">
    <div class="space-y-2">
      <h3 :id="darkModeId" class="text-sm font-medium">{{ props.darkModeLabel ?? t('rui.theme.darkMode') }}</h3>
      <div :aria-labelledby="darkModeId" class="flex flex-wrap gap-1" role="group">
        <button
          v-for="mode in DARK_MODES"
          :key="mode"
          :aria-pressed="darkMode === mode"
          :class="[segment, darkMode === mode ? selected : unselected]"
          type="button"
          @click="setDarkMode(mode)"
        >
          {{ t(`rui.theme.darkModes.${mode}`) }}
        </button>
      </div>
    </div>

    <div v-if="offeredThemes.length > 1" class="space-y-2">
      <h3 class="text-sm font-medium">{{ props.themeLabel ?? t('rui.theme.theme') }}</h3>
      <ThemePicker :label="props.themeLabel"/>
    </div>

    <div v-if="offeredFeels.length > 1" class="space-y-2">
      <h3 :id="feelId" class="text-sm font-medium">{{ props.feelLabel ?? t('rui.theme.feel') }}</h3>
      <div :aria-labelledby="feelId" class="flex flex-wrap gap-1" role="group">
        <button
          v-for="feel in offeredFeels"
          :key="feel"
          :aria-pressed="activeFeel === feel"
          :class="[segment, activeFeel === feel ? selected : unselected]"
          type="button"
          @click="setFeel(feel)"
        >
          {{ t(`rui.theme.feels.${feel}`) }}
        </button>
      </div>
    </div>
  </div>
</template>
