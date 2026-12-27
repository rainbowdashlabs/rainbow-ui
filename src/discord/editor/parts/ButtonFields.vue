<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import LabelledField from '../../../components/input/LabelledField.vue'
import SelectInput from '../../../components/input/select/SelectInput.vue'
import TextInput from '../../../components/input/text/TextInput.vue'
import {DISCORD_LIMITS} from '../../limits'
import {ButtonStyle, type ButtonComponent} from '../../types'
import type {DiscordIssue} from '../../validate'
import {useComponentEditor} from '../componentContext'
import {useIssues} from '../issueText'
import {useEditorLabels} from '../editorLabels'

/** The label of a button, and its address or, for one that sends an interaction, its style and id. */
const props = defineProps<{
  path: (string | number)[]
  issues: readonly DiscordIssue[]
}>()

const button = defineModel<ButtonComponent>({required: true})

const labels = useEditorLabels()
const marks = useIssues(() => props.issues)

const styles = computed(() => [
  {value: ButtonStyle.PRIMARY, label: labels.value.stylePrimary},
  {value: ButtonStyle.SECONDARY, label: labels.value.styleSecondary},
  {value: ButtonStyle.SUCCESS, label: labels.value.styleSuccess},
  {value: ButtonStyle.DANGER, label: labels.value.styleDanger},
])

const style = computed({
  get: () => String(button.value.style),
  set: (value: string) => { button.value.style = Number(value) as ButtonComponent['style'] },
})
</script>

<template>
  <div class="grid gap-2 sm:grid-cols-2">
    <LabelledField :error="marks.message(...path, 'label')" :label="labels.label">
      <TextInput v-model="button.label" :maxlength="DISCORD_LIMITS.buttonLabel"/>
    </LabelledField>
    <LabelledField v-if="button.style === ButtonStyle.LINK" :error="marks.message(...path, 'url')" :label="labels.url">
      <TextInput v-model="button.url" type="url"/>
    </LabelledField>
    <template v-else>
      <LabelledField :label="labels.style">
        <SelectInput v-model="style">
          <option v-for="entry in styles" :key="entry.value" :value="String(entry.value)">{{ entry.label }}</option>
        </SelectInput>
      </LabelledField>
      <LabelledField :error="marks.message(...path, 'custom_id')" :label="labels.customId">
        <TextInput v-model="button.custom_id"/>
      </LabelledField>
    </template>
  </div>
</template>
