<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import IconButton from '../../../components/button/IconButton.vue'
import DragList from '../../../components/input/DragList.vue'
import {useEditorDisabled} from '../editorDisabled'
import {DISCORD_LIMITS} from '../../limits'
import type {ButtonComponent} from '../../types'
import type {DiscordIssue} from '../../validate'
import ButtonFields from './ButtonFields.vue'
import ComponentAddMenu from './ComponentAddMenu.vue'
import {newButton, offeredChildren} from '../componentBlocks'
import {useComponentEditor} from '../componentContext'
import {moved, useObjectKeys} from '../draft'
import {useEditorLabels} from '../editorLabels'
import {useIssues} from '../issueText'

/** The buttons of an action row, up to five, of the kinds the app allows. */
const props = defineProps<{
  path: (string | number)[]
  issues: readonly DiscordIssue[]
}>()

const buttons = defineModel<ButtonComponent[]>({required: true})

const labels = useEditorLabels()
const {allowed} = useComponentEditor()
const marks = useIssues(() => props.issues)
const keyOf = useObjectKeys()
const offered = computed(() => offeredChildren('actionRow', allowed.value))
const full = computed(() => buttons.value.length >= DISCORD_LIMITS.rowButtons)

function add(kind: string) {
  buttons.value.push(newButton(kind === 'button' ? 'button' : 'linkButton'))
}
const locked = useEditorDisabled()
</script>

<template>
  <div class="flex flex-col gap-2">
    <p v-if="marks.message(...path)" class="text-xs text-error">{{ marks.message(...path) }}</p>
    <DragList v-slot="{item, index}" :disabled="locked" :items="buttons" :key-fn="keyOf" @reorder="(from, to) => moved(buttons, from, to)">
      <div :class="marks.within(...path, index) ? 'border-error' : 'border-(--border)'" class="flex flex-1 items-start gap-2 rounded-theme border p-2">
        <ButtonFields :issues="issues" :model-value="item" :path="[...path, index]" class="flex-1" @update:model-value="buttons[index] = $event"/>
        <IconButton :icon="['fas', 'trash']" :label="labels.remove" @click="buttons.splice(index, 1)"/>
      </div>
    </DragList>
    <ComponentAddMenu :full="full" :kinds="offered" @add="add"/>
  </div>
</template>
