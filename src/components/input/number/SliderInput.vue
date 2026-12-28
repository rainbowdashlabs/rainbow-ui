<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed, useId} from 'vue'

const model = defineModel<number>({default: 0})

const props = withDefaults(defineProps<{
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  showInput?: boolean
  /**
   * What a label's `for` refers to, generated where the caller gives none. The number field beside
   * the slider carries it with `-value` appended.
   */
  id?: string
  /** What screen readers present for the value where the number alone means nothing, such as a width. */
  valueText?: string
}>(), {
  min: 0,
  max: 100,
  step: 1,
  showInput: false,
  id: undefined,
  valueText: undefined,
})

const generatedId = useId()
const sliderId = computed(() => props.id ?? generatedId)

const percentage = computed(() =>
    ((model.value - props.min) / (props.max - props.min)) * 100
)
</script>

<template>
  <div class="flex items-center gap-3">
    <input
        :id="sliderId"
        v-model.number="model"
        :aria-valuetext="valueText"
        :disabled="disabled"
        :max="max"
        :min="min"
        :step="step"
        :style="{
        background: disabled
          ? undefined
          : `linear-gradient(to right, var(--color-primary) ${percentage}%, var(--field-border) ${percentage}%)`,
      }"
        class="w-full h-2 rounded-full appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-(--field-border)"
        type="range"
    />
    <input
        v-if="showInput"
        :id="`${sliderId}-value`"
        v-model.number="model"
        :disabled="disabled"
        :max="max"
        :min="min"
        :step="step"
        class="w-16 shrink-0 px-2 py-1 text-sm text-center rounded-theme border border-(--field-border) bg-(--field-bg) text-(--text) outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed scheme-light dark:scheme-dark"
        type="number"
    />
  </div>
</template>

<style scoped>
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 1rem;
  height: 1rem;
  border-radius: 9999px;
  background: var(--color-primary);
  cursor: pointer;
  border: 2px solid white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

input[type="range"]::-moz-range-thumb {
  width: 1rem;
  height: 1rem;
  border-radius: 9999px;
  background: var(--color-primary);
  cursor: pointer;
  border: 2px solid white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

input[type="range"]:disabled::-webkit-slider-thumb {
  cursor: not-allowed;
}

input[type="range"]:disabled::-moz-range-thumb {
  cursor: not-allowed;
}
</style>
