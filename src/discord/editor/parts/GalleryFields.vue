<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import IconButton from '../../../components/button/IconButton.vue'
import SecondaryButton from '../../../components/button/SecondaryButton.vue'
import DragList from '../../../components/input/DragList.vue'
import {useEditorDisabled} from '../editorDisabled'
import LabelledField from '../../../components/input/LabelledField.vue'
import TextInput from '../../../components/input/text/TextInput.vue'
import CheckboxInput from '../../../components/input/toggle/CheckboxInput.vue'
import {DISCORD_LIMITS} from '../../limits'
import type {MediaGalleryItem} from '../../types'
import type {DiscordIssue} from '../../validate'
import {moved, useObjectKeys} from '../draft'
import {useEditorLabels} from '../editorLabels'
import {useIssues} from '../issueText'

/** The pictures of a gallery, up to ten, each an address with a description and a spoiler mark. */
const props = defineProps<{
  path: (string | number)[]
  issues: readonly DiscordIssue[]
}>()

const items = defineModel<MediaGalleryItem[]>({required: true})

const labels = useEditorLabels()
const marks = useIssues(() => props.issues)
const keyOf = useObjectKeys()
const full = computed(() => items.value.length >= DISCORD_LIMITS.galleryItems)
const locked = useEditorDisabled()
</script>

<template>
  <div class="flex flex-col gap-2">
    <p v-if="marks.message(...path)" class="text-xs text-error">{{ marks.message(...path) }}</p>
    <DragList v-slot="{item, index}" :disabled="locked" :items="items" :key-fn="keyOf" @reorder="(from, to) => moved(items, from, to)">
      <div class="flex flex-1 flex-col gap-2">
        <div class="flex items-end gap-2">
          <LabelledField :error="marks.message(...path, index, 'media', 'url')" :label="labels.url" class="flex-1">
            <TextInput v-model="item.media.url" type="url"/>
          </LabelledField>
          <IconButton :icon="['fas', 'trash']" :label="labels.remove" @click="items.splice(index, 1)"/>
        </div>
        <LabelledField :error="marks.message(...path, index, 'description')" :label="labels.description" hint>
          <TextInput :model-value="item.description ?? ''" @update:model-value="item.description = $event || undefined"/>
        </LabelledField>
        <label class="flex items-center gap-2 text-sm">
          <CheckboxInput :model-value="!!item.spoiler" @update:model-value="item.spoiler = $event || undefined"/>
          {{ labels.spoiler }}
        </label>
      </div>
    </DragList>
    <SecondaryButton :disabled="full" class="self-start" compact data-testid="gallery-add" @click="items.push({media: {url: ''}})">
      + {{ labels.picture }}
    </SecondaryButton>
  </div>
</template>
