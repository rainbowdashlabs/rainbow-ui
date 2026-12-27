<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script setup lang="ts">
import AppIcon from '../icon/AppIcon.vue'
import {ref} from 'vue'
import SecondaryButton from '../button/SecondaryButton.vue'
import {useI18n} from 'vue-i18n'

const {t} = useI18n()

defineProps<{
  accept?: string
  label?: string
  /** Text shown while no file is chosen; the kit's text when left out. */
  emptyLabel?: string
}>()

const emit = defineEmits<{
  select: [file: File]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const fileName = ref('')

function openPicker() {
  fileInput.value?.click()
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const [file] = Array.from(input.files ?? [])
  if (file) {
    fileName.value = file.name
    emit('select', file)
  }
}
</script>

<template>
  <div class="flex items-center gap-3">
    <SecondaryButton @click="openPicker">
      <AppIcon :icon="['fas', 'upload']" class="mr-1"/>
      {{ label ?? t('rui.common.selectFile') }}
    </SecondaryButton>
    <span v-if="fileName" class="text-sm text-(--text) truncate">{{ fileName }}</span>
    <span v-else class="text-sm text-(--text-muted)">{{ emptyLabel ?? t('rui.common.noFileSelected') }}</span>
    <input ref="fileInput" type="file" :accept="accept" class="hidden" aria-hidden="true" @change="onFileChange"/>
  </div>
</template>
