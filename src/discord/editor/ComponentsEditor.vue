<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed, ref} from 'vue'
import TabBar from '../../components/navigation/TabBar.vue'
import {DISCORD_LIMITS} from '../limits'
import {parseComponents} from '../payload'
import type {AnyComponent, TopLevelComponent} from '../types'
import {ALL_COMPONENT_KINDS, componentCharacters, componentMessageIssues, countComponents, type ComponentKind} from '../validate'
import JsonPanel from './JsonPanel.vue'
import ComponentList from './parts/ComponentList.vue'
import {provideComponentEditor} from './componentContext'
import {provideEditorDisabled} from './editorDisabled'
import {useDraft} from './draft'
import {useEditorLabels, type DiscordEditorLabelsInput} from './editorLabels'
import {useIssues} from './issueText'

/**
 * Edits a Components V2 message, as blocks or as JSON: containers, texts, sections, galleries,
 * separators, rows of buttons and files, nested the way Discord nests them. Only the kinds in
 * `allowed` can be added, and any other kind a pasted message holds is marked; `reserved` counts
 * the components the app adds to every message itself against Discord's limit of 40, and a block
 * that would not fit into what is left cannot be added.
 *
 * <p>The preview is not part of the editor; the app places a {@link DiscordComponents} beside it.
 */
const props = withDefaults(defineProps<{
  /** The kinds the app accepts; every kind when left out. */
  allowed?: readonly ComponentKind[]
  /** Components the app adds to every message, counted against the limit. */
  reserved?: number
  /** Texts to show in place of the kit's. */
  labels?: DiscordEditorLabelsInput
  /** Locks every field and block, for an app that is busy saving. */
  disabled?: boolean
}>(), {allowed: () => ALL_COMPONENT_KINDS, reserved: 0, labels: undefined, disabled: false})

const components = defineModel<TopLevelComponent[]>({required: true})

const texts = useEditorLabels(() => props.labels)
const draft = useDraft(components)
const view = ref('blocks')

const count = computed(() => countComponents(draft.value) + props.reserved)
const characters = computed(() => componentCharacters(draft.value))

provideComponentEditor(() => props.allowed, () => DISCORD_LIMITS.components - count.value)
provideEditorDisabled(() => props.disabled)

const allIssues = computed(() => componentMessageIssues(draft.value, props.allowed, props.reserved))
const marks = useIssues(() => allIssues.value)

const list = computed({
  get: () => draft.value as AnyComponent[],
  set: (value: AnyComponent[]) => { draft.value = value as TopLevelComponent[] },
})

const tabs = computed(() => [
  {key: 'blocks', label: texts.value.blocks},
  {key: 'json', label: texts.value.json},
])

/** Whether the message would be refused, for an app that holds back saving. */
const valid = computed(() => allIssues.value.length === 0)

defineExpose({valid, issues: allIssues})
</script>

<template>
  <fieldset :disabled="disabled" class="m-0 flex min-w-0 flex-col gap-4 border-0 p-0" data-testid="components-editor">
    <TabBar v-model="view" :tabs="tabs"/>

    <template v-if="view === 'blocks'">
      <ComponentList v-model="list" :issues="allIssues" :path="['components']" parent="message"/>
      <div class="flex flex-wrap justify-end gap-4 text-xs tabular-nums">
        <span :class="count > DISCORD_LIMITS.components ? 'text-error' : 'text-(--text-muted)'" data-testid="components-count">
          {{ texts.components(count, DISCORD_LIMITS.components) }}
        </span>
        <span :class="characters > DISCORD_LIMITS.componentText ? 'text-error' : 'text-(--text-muted)'" data-testid="components-characters">
          {{ texts.characters(characters, DISCORD_LIMITS.componentText) }}
        </span>
      </div>
      <p v-if="marks.message('components')" class="text-xs text-error">{{ marks.message('components') }}</p>
    </template>

    <JsonPanel v-else v-model="draft" :parse="parseComponents"/>
  </fieldset>
</template>
