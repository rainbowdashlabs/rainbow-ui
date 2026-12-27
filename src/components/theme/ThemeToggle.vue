<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {faCircleHalfStroke, faMoon, faSun} from '@fortawesome/free-solid-svg-icons'
import {FontAwesomeIcon} from '@fortawesome/vue-fontawesome'
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import {useTheme} from '../../composables/useTheme'
import {DarkMode, type DarkModeValue} from '../../theme/themes'

/**
 * A button that cycles the appearance through system, light and dark, showing the current one.
 */
const props = defineProps<{
  /** Accessible label of the button; the kit's text when left out. */
  label?: string
}>()

const {t} = useI18n()
const {darkMode, setDarkMode} = useTheme()

const NEXT: Record<DarkModeValue, DarkModeValue> = {
  [DarkMode.SYSTEM]: DarkMode.LIGHT,
  [DarkMode.LIGHT]: DarkMode.DARK,
  [DarkMode.DARK]: DarkMode.SYSTEM,
}
const ICONS = {
  [DarkMode.SYSTEM]: faCircleHalfStroke,
  [DarkMode.LIGHT]: faSun,
  [DarkMode.DARK]: faMoon,
}

const label = computed(() => props.label ?? t('rui.theme.toggle'))
const title = computed(() => `${label.value}: ${t(`rui.theme.darkModes.${darkMode.value}`)}`)
</script>

<template>
  <button
    :aria-label="title"
    :title="title"
    class="inline-flex h-9 w-9 items-center justify-center rounded-theme text-(--text) hover:bg-(--bg-accent) focus-visible:outline-2 focus-visible:outline-primary"
    type="button"
    @click="setDarkMode(NEXT[darkMode])"
  >
    <FontAwesomeIcon :icon="ICONS[darkMode]" class="h-5 w-5"/>
  </button>
</template>
