<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import {useTheme} from '../../composables/useTheme'
import {DarkMode, type DarkModeValue} from '../../theme/themes'
import IconButton from '../button/IconButton.vue'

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
const ICONS: Record<DarkModeValue, [string, string]> = {
  [DarkMode.SYSTEM]: ['fas', 'circle-half-stroke'],
  [DarkMode.LIGHT]: ['fas', 'sun'],
  [DarkMode.DARK]: ['fas', 'moon'],
}

const title = computed(() => `${props.label ?? t('rui.theme.toggle')}: ${t(`rui.theme.darkModes.${darkMode.value}`)}`)
</script>

<template>
  <IconButton
    :icon="ICONS[darkMode]"
    :label="title"
    class="text-(--text) hover:bg-(--bg-accent)"
    @click="setDarkMode(NEXT[darkMode])"
  />
</template>
