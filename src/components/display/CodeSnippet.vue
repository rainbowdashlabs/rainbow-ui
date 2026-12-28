<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed, onBeforeUnmount, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import IconButton from '../button/IconButton.vue'

/**
 * A piece of code, inline or as a block, with a button that copies it where `copyable` is set.
 * What is copied is `code` where given, else the text of the slot. Where the browser offers no
 * clipboard, such as on a page served without https, or refuses to write to it, the button shows
 * that copying failed.
 */
const props = defineProps<{
  block?: boolean
  copyable?: boolean
  /** The text the button copies, where it differs from what is shown. */
  code?: string
  /** Accessible label of the copy button; the kit's text when left out. */
  copyLabel?: string
  /** Accessible label of the button right after copying; the kit's text when left out. */
  copiedLabel?: string
  /** Accessible label of the button after copying failed; the kit's text when left out. */
  failedLabel?: string
}>()

const {t} = useI18n()
const element = ref<HTMLElement | null>(null)
const state = ref<'idle' | 'copied' | 'failed'>('idle')
let reset: ReturnType<typeof setTimeout> | undefined

const label = computed(() => {
  if (state.value === 'copied') return props.copiedLabel ?? t('rui.common.copied')
  if (state.value === 'failed') return props.failedLabel ?? t('rui.common.copyFailed')
  return props.copyLabel ?? t('rui.common.copy')
})

const icon = computed<[string, string]>(() => {
  if (state.value === 'copied') return ['fas', 'check']
  if (state.value === 'failed') return ['fas', 'xmark']
  return ['fas', 'copy']
})

async function copy() {
  const text = props.code ?? element.value?.textContent ?? ''
  try {
    if (!globalThis.navigator?.clipboard) throw new Error('No clipboard')
    await navigator.clipboard.writeText(text)
    state.value = 'copied'
  } catch {
    state.value = 'failed'
  }
  clearTimeout(reset)
  reset = setTimeout(() => { state.value = 'idle' }, 1500)
}

onBeforeUnmount(() => clearTimeout(reset))

defineExpose({copy})
</script>

<template>
  <span :class="block ? 'flex items-start gap-2' : 'inline-flex items-center gap-1'">
    <code
        ref="element"
        :class="block ? 'block min-w-0 flex-1 overflow-x-auto whitespace-pre px-3 py-2 text-xs' : 'px-2 py-1'"
        class="rounded bg-(--bg-accent) font-mono"
    >
      <slot/>
    </code>
    <IconButton
        v-if="copyable"
        :icon="icon"
        :label="label"
        class="shrink-0 text-(--text-muted) hover:bg-(--bg-accent)"
        data-testid="code-copy"
        @click="copy"
    />
  </span>
</template>
