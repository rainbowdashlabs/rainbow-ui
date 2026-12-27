<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script generic="T" lang="ts" setup>
import {computed, ref, useId, watch} from 'vue'
import {BORDERED_INPUT_CLASSES} from '../../components/input/inputClasses'
import {toJson, type ParseResult} from '../payload'
import {useEditorLabels} from './editorLabels'

type ParseReason = (ParseResult<unknown> & {ok: false})['reason']

/**
 * The JSON of an editor's model, editable. A text that reads as a model replaces the model at once;
 * one that does not is marked, with why, and the model keeps its last good state until the text
 * reads again. JSON pasted from an external builder is read the same way.
 *
 * <p>While the reader types, the text stays as typed even where the model holds it in another form,
 * such as a block left out until it is complete; on leaving the field the text takes the model's
 * form. A change of the model from outside replaces the text at once.
 */
const props = defineProps<{
  parse: (text: string) => ParseResult<T>
  /** Accessible label of the field; the kit's text when left out. */
  label?: string
  /** Shown for a text that is no JSON; the kit's text when left out. */
  syntaxLabel?: string
  /** Shown for JSON of another shape; the kit's text when left out. */
  shapeLabel?: string
}>()

const model = defineModel<T>({required: true})

const labels = useEditorLabels(() => ({jsonLabel: props.label, jsonSyntax: props.syntaxLabel, jsonShape: props.shapeLabel}))
const id = useId()
const text = ref(toJson(model.value))
const problem = ref<ParseReason | null>(null)
let typed: string | null = null

watch(model, value => {
  const json = toJson(value)
  if (json === typed) return
  typed = null
  problem.value = null
  text.value = json
}, {deep: true})

function edit(value: string) {
  text.value = value
  const result = props.parse(value)
  if (result.ok) {
    problem.value = null
    typed = toJson(result.value)
    model.value = result.value
  } else {
    problem.value = result.reason
  }
}

function settle() {
  if (problem.value) return
  typed = null
  text.value = toJson(model.value)
}

const message = computed(() => {
  if (!problem.value) return null
  return problem.value === 'syntax' ? labels.value.jsonSyntax : labels.value.jsonShape
})
</script>

<template>
  <div class="flex flex-col gap-1">
    <label :for="id" class="text-sm font-medium">{{ labels.jsonLabel }}</label>
    <textarea
        :id="id"
        :aria-describedby="message ? `${id}-problem` : undefined"
        :aria-invalid="!!message || undefined"
        :class="[BORDERED_INPUT_CLASSES, message ? 'border-error!' : '']"
        :value="text"
        class="min-h-64 w-full resize-y font-mono text-xs"
        data-testid="json-panel"
        spellcheck="false"
        @blur="settle"
        @input="edit(($event.target as HTMLTextAreaElement).value)"
    />
    <p v-if="message" :id="`${id}-problem`" class="text-xs text-error" data-testid="json-problem" role="alert">{{ message }}</p>
  </div>
</template>
