<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import BaseInput from '../BaseInput.vue'

/**
 * A field for one email address: phones offer their address keyboard and browsers their saved
 * addresses.
 */
const model = defineModel<string>()

withDefaults(defineProps<{
  placeholder?: string
  disabled?: boolean
  /** Standard autocomplete token(s); `email` when left out. */
  autocomplete?: string
}>(), {autocomplete: 'email'})
</script>

<template>
  <BaseInput
      v-model="model"
      :disabled="disabled"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      type="email"
      inputmode="email"
  />
</template>
