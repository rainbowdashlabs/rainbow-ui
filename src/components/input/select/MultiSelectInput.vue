<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import AppIcon from '../../icon/AppIcon.vue'
import {computed, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import SecondaryButton from '../../button/SecondaryButton.vue'
import IconButton from '../../button/IconButton.vue'
import PillBadge from '../../badge/PillBadge.vue'
import DropdownPanel from './dropdown/DropdownPanel.vue'
import DropdownListbox from './dropdown/DropdownListbox.vue'
import DropdownOption from './dropdown/DropdownOption.vue'

/**
 * Several choices shown as chips, with a button that adds one more from whatever is not chosen yet.
 * The button goes away once everything is.
 */
const modelValue = defineModel<string[]>({required: true})

const props = defineProps<{
  options: { value: string; label: string }[]
  placeholder?: string
  /** Chips and an icon-only add button share one wrapping line, for a row too tight for a labelled button below the chips. */
  inline?: boolean
  /** Label of the button that removes a choice; the kit's text when left out. */
  removeLabel?: string
}>()

const {t} = useI18n()

const open = ref(false)

const selectedSet = computed(() => new Set(modelValue.value))

/** The choices in the order the options list them, whatever order they were picked in. */
const chosenInOrder = computed(() => props.options
    .filter(o => selectedSet.value.has(o.value))
    .map(o => o.value)
    .concat(modelValue.value.filter(v => !props.options.some(o => o.value === v))))

const availableOptions = computed(() => props.options.filter(o => !selectedSet.value.has(o.value)))

/** Adds the entry to the choices; the list itself keeps no choice of its own. */
function add(event: Event, value: string) {
  event.preventDefault()
  modelValue.value = [...modelValue.value, value]
  open.value = false
}

function remove(value: string) {
  modelValue.value = modelValue.value.filter(v => v !== value)
}

function getLabel(value: string): string {
  return props.options.find(o => o.value === value)?.label ?? value
}
</script>

<template>
  <div :class="inline ? 'flex flex-wrap items-center gap-1' : 'space-y-2'">
    <div v-if="modelValue.length > 0" :class="inline ? 'contents' : 'flex flex-wrap gap-1'">
      <PillBadge
          v-for="val in chosenInOrder"
          :key="val"
          class="gap-1 px-2.5 py-1 text-xs font-medium bg-primary/10 text-primary border border-primary/20"
      >
        {{ getLabel(val) }}
        <button class="hover:text-error" type="button" :aria-label="removeLabel ?? t('rui.common.remove')" @click="remove(val)">
          <AppIcon :icon="['fas', 'xmark']" class="h-3 w-3"/>
        </button>
      </PillBadge>
    </div>

    <DropdownPanel v-if="availableOptions.length > 0" v-model:open="open" panel-class="w-64 max-h-48">
      <template #trigger>
        <IconButton v-if="inline" :icon="['fas', 'plus']" :label="placeholder ?? t('rui.dropdown.add')" aria-haspopup="listbox"/>
        <SecondaryButton v-else :icon="['fas', 'plus']" aria-haspopup="listbox">
          {{ placeholder ?? t('rui.dropdown.add') }}
        </SecondaryButton>
      </template>
      <DropdownListbox :label="placeholder ?? t('rui.dropdown.add')">
        <DropdownOption
            v-for="opt in availableOptions"
            :key="opt.value"
            :value="opt.value"
            @select="add($event, opt.value)"
        >
          {{ opt.label }}
        </DropdownOption>
      </DropdownListbox>
    </DropdownPanel>
  </div>
</template>
