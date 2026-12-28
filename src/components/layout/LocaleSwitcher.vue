<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed, unref, type MaybeRef, type Ref} from 'vue'
import {useI18n} from 'vue-i18n'
import BareButton from '../button/BareButton.vue'
import DropdownMenuItem from '../button/DropdownMenuItem.vue'
import Popover from '../feedback/Popover.vue'
import AppIcon from '../icon/AppIcon.vue'
import {localeOptions, type LocaleOption} from '../../i18n/locales'

/**
 * Switches the interface language, each language named in itself.
 *
 * <p>Under `@nuxtjs/i18n` the switch goes through its `setLocale`, which also writes the language
 * cookie, so the next page the server renders is in the chosen language too. With plain vue-i18n it
 * sets the locale and the app keeps the choice where it wants.
 *
 * <p>Left without `locales`, it offers every language `@nuxtjs/i18n` is configured with, whose
 * messages load only once chosen, and under plain vue-i18n every language that has messages.
 */
const props = defineProps<{
  /** The languages offered; every locale the app's i18n is configured with when left out. */
  locales?: LocaleOption[]
  /** Accessible label of the button; the kit's text when left out. */
  label?: string
}>()

const emit = defineEmits<{
  change: [code: string]
}>()

/** What `@nuxtjs/i18n` adds to vue-i18n's composer and the switch relies on. */
interface NuxtComposer {
  setLocale?: (code: string) => Promise<void>
  localeCodes?: MaybeRef<string[]>
}

const i18n = useI18n()
const {locale, availableLocales, t} = i18n
const nuxt = i18n as NuxtComposer

const offered = computed(() => props.locales ?? localeOptions(unref(nuxt.localeCodes) ?? availableLocales))
const current = computed(() => offered.value.find(option => option.code === locale.value) ?? {code: locale.value, nativeName: locale.value})
const shownLabel = computed(() => props.label ?? t('rui.shell.language'))

async function choose(code: string, close: () => void) {
  close()
  if (nuxt.setLocale) await nuxt.setLocale(code)
  else (locale as Ref<string>).value = code
  emit('change', code)
}
</script>

<template>
  <Popover :label="shownLabel" align="end" class="inline-block" role="menu" test-id="locale-switcher">
    <template #trigger="{toggle, triggerAttrs}">
      <BareButton
          :aria-label="`${shownLabel}: ${current.nativeName}`"
          class="flex items-center gap-2 rounded-theme px-2 py-1 text-sm hover:bg-(--bg-accent)"
          data-testid="locale-switcher-trigger"
          v-bind="triggerAttrs"
          @click.stop="toggle"
      >
        <AppIcon :icon="['fas', 'language']" aria-hidden="true" class="h-4 w-4"/>
        <span>{{ current.nativeName }}</span>
      </BareButton>
    </template>
    <template #default="{close}">
      <DropdownMenuItem
          v-for="option in offered"
          :key="option.code"
          :icon="option.code === locale ? ['fas', 'check'] : undefined"
          :lang="option.code"
          :data-testid="`locale-${option.code}`"
          @click="choose(option.code, close)"
      >
        {{ option.nativeName }}
      </DropdownMenuItem>
    </template>
  </Popover>
</template>
