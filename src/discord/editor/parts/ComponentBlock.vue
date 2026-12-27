<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import IconButton from '../../../components/button/IconButton.vue'
import ColorInput from '../../../components/input/ColorInput.vue'
import LabelledField from '../../../components/input/LabelledField.vue'
import SelectInput from '../../../components/input/select/SelectInput.vue'
import TextInput from '../../../components/input/text/TextInput.vue'
import CheckboxInput from '../../../components/input/toggle/CheckboxInput.vue'
import {ComponentType, hexOf, type AnyComponent} from '../../types'
import {kindOf, type DiscordIssue} from '../../validate'
import ButtonFields from './ButtonFields.vue'
import ComponentList from './ComponentList.vue'
import GalleryFields from './GalleryFields.vue'
import RowFields from './RowFields.vue'
import SectionFields from './SectionFields.vue'
import DiscordMarkdownField from '../DiscordMarkdownField.vue'
import {useComponentEditor} from '../componentContext'
import {useIssues} from '../issueText'
import {useEditorLabels} from '../editorLabels'

/**
 * One component of a Components V2 message as a block: its kind and a button that takes it away,
 * the fields of its kind, and for a container the blocks it holds. A block holding something
 * Discord or the app would refuse is marked.
 */
const props = defineProps<{
  path: (string | number)[]
  issues: readonly DiscordIssue[]
}>()

const component = defineModel<AnyComponent>({required: true})

const emit = defineEmits<{
  remove: []
}>()

const labels = useEditorLabels()
const marks = useIssues(() => props.issues)

const kind = computed(() => kindOf(component.value))
const invalid = computed(() => marks.within(...props.path))

const accent = computed({
  get: () => component.value.type === ComponentType.CONTAINER && component.value.accent_color != null
    ? hexOf(component.value.accent_color)
    : '#5865f2',
  set: (value: string) => {
    if (component.value.type === ComponentType.CONTAINER) component.value.accent_color = Number.parseInt(value.slice(1), 16)
  },
})

const hasAccent = computed({
  get: () => component.value.type === ComponentType.CONTAINER && component.value.accent_color != null,
  set: (on: boolean) => {
    if (component.value.type !== ComponentType.CONTAINER) return
    if (on) component.value.accent_color = 0x5865f2
    else delete component.value.accent_color
  },
})

const spacing = computed({
  get: () => component.value.type === ComponentType.SEPARATOR ? String(component.value.spacing ?? 1) : '1',
  set: (value: string) => {
    if (component.value.type === ComponentType.SEPARATOR) component.value.spacing = value === '2' ? 2 : 1
  },
})
</script>

<template>
  <div :data-invalid="invalid || undefined" class="rui-component-block" data-testid="component-block">
    <header class="flex items-center justify-between gap-2">
      <span class="text-sm font-semibold">{{ labels.kinds[kind] }}</span>
      <IconButton :icon="['fas', 'trash']" :label="labels.remove" data-testid="component-remove" @click="emit('remove')"/>
    </header>
    <p v-if="marks.message(...path)" class="text-xs text-error">{{ marks.message(...path) }}</p>

    <template v-if="component.type === ComponentType.CONTAINER">
      <div class="flex flex-wrap items-center gap-4">
        <label class="flex items-center gap-2 text-sm">
          <CheckboxInput v-model="hasAccent"/>
          {{ labels.accent }}
        </label>
        <ColorInput v-if="hasAccent" v-model="accent"/>
        <label class="flex items-center gap-2 text-sm">
          <CheckboxInput :model-value="!!component.spoiler" @update:model-value="component.spoiler = $event || undefined"/>
          {{ labels.spoiler }}
        </label>
      </div>
      <p v-if="marks.message(...path, 'components')" class="text-xs text-error">{{ marks.message(...path, 'components') }}</p>
      <ComponentList v-model="component.components" :issues="issues" parent="container" :path="[...path, 'components']"/>
    </template>

    <LabelledField v-else-if="component.type === ComponentType.TEXT_DISPLAY" :error="marks.message(...path, 'content')" :label="labels.text">
      <DiscordMarkdownField v-model="component.content" :rows="4"/>
    </LabelledField>

    <SectionFields v-else-if="component.type === ComponentType.SECTION" v-model="component" :issues="issues" :path="path"/>

    <template v-else-if="component.type === ComponentType.MEDIA_GALLERY">
      <GalleryFields v-model="component.items" :issues="issues" :path="[...path, 'items']"/>
    </template>

    <div v-else-if="component.type === ComponentType.SEPARATOR" class="flex flex-wrap items-center gap-4">
      <label class="flex items-center gap-2 text-sm">
        <CheckboxInput :model-value="component.divider !== false" @update:model-value="component.divider = $event"/>
        {{ labels.divider }}
      </label>
      <LabelledField :label="labels.spacing">
        <SelectInput v-model="spacing">
          <option value="1">{{ labels.spacingSmall }}</option>
          <option value="2">{{ labels.spacingLarge }}</option>
        </SelectInput>
      </LabelledField>
    </div>

    <RowFields v-else-if="component.type === ComponentType.ACTION_ROW" v-model="component.components" :issues="issues" :path="[...path, 'components']"/>

    <template v-else-if="component.type === ComponentType.FILE">
      <LabelledField :error="marks.message(...path, 'file', 'url')" :help="labels.fileHelp" :label="labels.url">
        <TextInput v-model="component.file.url"/>
      </LabelledField>
    </template>

    <ButtonFields v-else-if="component.type === ComponentType.BUTTON" v-model="component" :issues="issues" :path="path"/>

    <template v-else-if="component.type === ComponentType.THUMBNAIL">
      <LabelledField :error="marks.message(...path, 'media', 'url')" :label="labels.url">
        <TextInput v-model="component.media.url" type="url"/>
      </LabelledField>
    </template>
  </div>
</template>

<style scoped>
.rui-component-block {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-radius: var(--radius-theme);
  border: 1px solid var(--border);
  padding: 0.75rem;
}

.rui-component-block[data-invalid] {
  border-color: var(--color-error);
}
</style>
