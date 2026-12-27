<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import IconButton from '../../../components/button/IconButton.vue'

/**
 * One block of a Discord editor, an embed's author or a component: its name with a button that
 * removes it, the problem of the block as a whole, and its fields. A block with a problem anywhere
 * inside is framed in the error colour.
 */
const props = withDefaults(defineProps<{
  name: string
  removeLabel: string
  /** `xmark` takes a part off an embed; `trash` deletes a component with everything inside it. */
  removeIcon?: 'xmark' | 'trash'
  removeTestid?: string
  invalid?: boolean
  /** The problem of the block as a whole. */
  message?: string
}>(), {removeIcon: 'xmark'})

const emit = defineEmits<{remove: []}>()

const REMOVE_ICONS = {xmark: ['fas', 'xmark'], trash: ['fas', 'trash']} as const
</script>

<template>
  <section :data-invalid="invalid || undefined" class="rui-editor-block">
    <header>
      <span>{{ name }}</span>
      <IconButton :data-testid="removeTestid" :icon="[...REMOVE_ICONS[props.removeIcon]]" :label="removeLabel" @click="emit('remove')"/>
    </header>
    <p v-if="message" class="text-xs text-error">{{ message }}</p>
    <slot/>
  </section>
</template>

<style scoped>
.rui-editor-block {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-radius: var(--radius-theme);
  border: 1px solid var(--border);
  padding: 0.75rem;
}

.rui-editor-block[data-invalid] {
  border-color: var(--color-error);
}

.rui-editor-block > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
}
</style>
