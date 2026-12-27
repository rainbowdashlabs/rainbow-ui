<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import IconButton from '../../../components/button/IconButton.vue'
import SecondaryButton from '../../../components/button/SecondaryButton.vue'
import LabelledField from '../../../components/input/LabelledField.vue'
import TextInput from '../../../components/input/text/TextInput.vue'
import CheckboxInput from '../../../components/input/toggle/CheckboxInput.vue'
import RadioInput from '../../../components/input/toggle/RadioInput.vue'
import {DISCORD_LIMITS} from '../../limits'
import {ComponentType, type SectionComponent} from '../../types'
import {kindOf, type ComponentKind, type DiscordIssue} from '../../validate'
import ButtonFields from './ButtonFields.vue'
import DiscordMarkdownField from '../DiscordMarkdownField.vue'
import {newAccessory, offeredAccessories} from '../componentBlocks'
import {useComponentEditor} from '../componentContext'
import {useIssues} from '../issueText'
import {useEditorLabels} from '../editorLabels'

/** The texts of a section, one to three, and its accessory: a thumbnail or a button beside them. */
const props = defineProps<{
  path: (string | number)[]
  issues: readonly DiscordIssue[]
}>()

const section = defineModel<SectionComponent>({required: true})

const labels = useEditorLabels()
const {allowed, room} = useComponentEditor()
const marks = useIssues(() => props.issues)

const accessories = computed(() => offeredAccessories(allowed.value))
const accessoryKind = computed({
  get: (): string => kindOf(section.value.accessory),
  set: (kind: string) => { section.value.accessory = newAccessory(kind as ComponentKind) },
})
const full = computed(() => section.value.components.length >= DISCORD_LIMITS.sectionTexts || room.value <= 0)

function addText() {
  section.value.components.push({type: ComponentType.TEXT_DISPLAY, content: ''})
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <p v-if="marks.message(...path, 'components')" class="text-xs text-error">{{ marks.message(...path, 'components') }}</p>
    <div v-for="(text, index) in section.components" :key="index" class="flex items-start gap-2">
      <LabelledField :error="marks.message(...path, 'components', index, 'content')" :label="labels.text" class="flex-1">
        <DiscordMarkdownField v-model="text.content" :rows="2"/>
      </LabelledField>
      <IconButton v-if="section.components.length > 1" :icon="['fas', 'trash']" :label="labels.remove" @click="section.components.splice(index, 1)"/>
    </div>
    <SecondaryButton :disabled="full" class="self-start" compact data-testid="section-add-text" @click="addText">
      + {{ labels.kinds.textDisplay }}
    </SecondaryButton>

    <fieldset class="flex flex-col gap-2 rounded-theme border border-(--border) p-2" :class="marks.within(...path, 'accessory') ? 'border-error' : ''">
      <legend class="px-1 text-xs font-semibold">{{ labels.accessory }}</legend>
      <p v-if="marks.message(...path, 'accessory')" class="text-xs text-error">{{ marks.message(...path, 'accessory') }}</p>
      <div class="flex flex-wrap gap-3" role="radiogroup">
        <label v-for="kind in accessories" :key="kind" class="flex items-center gap-1.5 text-sm">
          <RadioInput v-model="accessoryKind" :value="kind"/>
          {{ labels.kinds[kind] }}
        </label>
      </div>
      <template v-if="section.accessory.type === ComponentType.THUMBNAIL">
        <LabelledField :error="marks.message(...path, 'accessory', 'media', 'url')" :label="labels.url">
          <TextInput v-model="section.accessory.media.url" type="url"/>
        </LabelledField>
        <LabelledField :label="labels.description" hint>
          <TextInput :model-value="section.accessory.description ?? ''" @update:model-value="section.accessory.description = $event || undefined"/>
        </LabelledField>
        <label class="flex items-center gap-2 text-sm">
          <CheckboxInput :model-value="!!section.accessory.spoiler" @update:model-value="section.accessory.spoiler = $event || undefined"/>
          {{ labels.spoiler }}
        </label>
      </template>
      <ButtonFields v-else v-model="section.accessory" :issues="issues" :path="[...path, 'accessory']"/>
    </fieldset>
  </div>
</template>
