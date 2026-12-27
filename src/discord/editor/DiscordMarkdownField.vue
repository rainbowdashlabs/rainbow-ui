<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed, nextTick, ref, useId} from 'vue'
import IconButton from '../../components/button/IconButton.vue'
import {BORDERED_BOX_CLASSES} from '../../components/input/inputClasses'
import DiscordMarkdown from '../DiscordMarkdown.vue'
import type {MentionContext} from '../types'
import {useEditorLabels} from './editorLabels'
import {FORMATS, applyFormat, type FormatKey} from './formatting'

/**
 * A text field for Discord markdown with a toolbar that wraps the selection in Discord's marks, a
 * counter against `limit`, and on request the text as Discord would show it under the field.
 *
 * <p>The counter turns to the error colour once the text is longer than `limit`, and so does the
 * frame, so the block causing a refusal is the one marked.
 */
const props = withDefaults(defineProps<{
  limit?: number
  rows?: number
  /** Leaves out the marks of whole lines, for a single-line text such as a title. */
  inline?: boolean
  /** Shows the text as Discord would under the field. */
  preview?: boolean
  mentions?: MentionContext
  placeholder?: string
  /** Accessible label of the field, where no label refers to it. */
  label?: string
  id?: string
  /** Marks the field as refused for a reason other than its length. */
  invalid?: boolean
  /** Accessible labels of the toolbar's buttons; the surrounding editor's or the kit's texts when left out. */
  formatLabels?: Partial<Record<FormatKey, string>>
}>(), {limit: undefined, rows: 3, placeholder: undefined, label: undefined, id: undefined, mentions: undefined, formatLabels: undefined})

const text = defineModel<string>({required: true})

const labels = useEditorLabels(() => ({formats: props.formatLabels}))
const generatedId = useId()
const fieldId = computed(() => props.id ?? generatedId)
const area = ref<HTMLTextAreaElement | null>(null)

const formats = computed(() => FORMATS.filter(format => !props.inline || !format.line))
const tooLong = computed(() => props.limit !== undefined && text.value.length > props.limit)
const marked = computed(() => tooLong.value || props.invalid)

function labelOf(key: FormatKey): string {
  return labels.value.formats[key]
}

async function format(key: FormatKey) {
  const element = area.value
  if (!element) return
  const result = applyFormat(text.value, element.selectionStart, element.selectionEnd, key)
  text.value = result.text
  await nextTick()
  element.focus()
  element.setSelectionRange(result.selectionStart, result.selectionEnd)
}
</script>

<template>
  <div class="flex flex-col gap-1">
    <div :class="[BORDERED_BOX_CLASSES, marked ? 'border-error!' : '']" class="flex flex-col">
      <div class="flex flex-wrap gap-0.5 border-b border-(--border) px-1 py-0.5" role="toolbar" :aria-controls="fieldId">
        <IconButton
            v-for="entry in formats"
            :key="entry.key"
            :data-testid="`format-${entry.key}`"
            :icon="entry.icon"
            :label="labelOf(entry.key)"
            class="h-7 w-7 text-(--text-muted)"
            @click="format(entry.key)"
        />
      </div>
      <textarea
          :id="fieldId"
          ref="area"
          v-model="text"
          :aria-invalid="marked || undefined"
          :aria-label="label"
          :placeholder="placeholder"
          :rows="inline ? 1 : rows"
          class="w-full resize-y bg-transparent px-3 py-2 font-mono text-sm outline-none"
          data-testid="markdown-field"
      />
    </div>
    <div v-if="limit !== undefined" :class="tooLong ? 'text-error' : 'text-(--text-muted)'" class="self-end text-xs tabular-nums" data-testid="markdown-counter">
      {{ text.length }} / {{ limit }}
    </div>
    <div v-if="preview && text" class="rounded-theme bg-(--bg-accent) px-3 py-2 text-sm">
      <DiscordMarkdown :content="text" :inline="inline" :mentions="mentions"/>
    </div>
  </div>
</template>
