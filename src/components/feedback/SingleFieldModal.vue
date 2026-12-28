<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script setup lang="ts">
import {useI18n} from 'vue-i18n'
import Modal from './Modal.vue'
import SubHeader from '../typography/SubHeader.vue'
import PrimaryButton from '../button/PrimaryButton.vue'
import SecondaryButton from '../button/SecondaryButton.vue'
import ButtonRow from '../button/ButtonRow.vue'
import TextInput from '../input/text/TextInput.vue'
import FailureAlert from './FailureAlert.vue'
import type {Failure} from '../../util/failure'

/**
 * A dialog for exactly one piece of text and confirms it.
 *
 * Confirming is blocked while the field is blank, so the caller never has to check for an empty
 * value. Every label is passed in, because these dialogs read very differently - "add a locale"
 * and "add a file" want their own wording, not a generic one.
 */
withDefaults(defineProps<{
  title: string
  placeholder: string
  confirmLabel: string
  /** Whether the confirmed value is being worked on, which holds the button back. */
  busy?: boolean
  /** Why the last confirmation failed, shown in the dialog so it is not hidden behind it. */
  failure?: Failure | null
  /** Text of the cancel button; the kit's text when left out. */
  cancelLabel?: string
}>(), {busy: false, failure: null})

const show = defineModel<boolean>('show', {required: true})
const value = defineModel<string>('value', {required: true})

const emit = defineEmits<{
  confirm: []
}>()

const {t} = useI18n()
</script>

<template>
  <Modal v-model="show">
    <div class="space-y-4">
      <SubHeader>{{ title }}</SubHeader>
      <TextInput v-model="value" :placeholder="placeholder"/>
      <FailureAlert :failure="failure"/>
      <ButtonRow pair align="end">
        <SecondaryButton @click="show = false">{{ cancelLabel ?? t('rui.common.cancel') }}</SecondaryButton>
        <PrimaryButton :disabled="!value.trim() || busy" @click="emit('confirm')">
          {{ confirmLabel }}
        </PrimaryButton>
      </ButtonRow>
    </div>
  </Modal>
</template>
