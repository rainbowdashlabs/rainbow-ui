<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import DragList from '../../../components/input/DragList.vue'
import {useEditorDisabled} from '../editorDisabled'
import type {AnyComponent} from '../../types'
import type {ComponentKind, DiscordIssue} from '../../validate'
import ComponentAddMenu from './ComponentAddMenu.vue'
import ComponentBlock from './ComponentBlock.vue'
import {newComponent, offeredChildren} from '../componentBlocks'
import {useComponentEditor} from '../componentContext'
import {moved, useObjectKeys} from '../draft'

/**
 * The components in one place, the message itself or a container: reorderable blocks and a row
 * that adds the kinds Discord lets that place hold and the app allows.
 */
const props = defineProps<{
  parent: ComponentKind | 'message'
  /** The path of the list, for the issues of its blocks. */
  path: (string | number)[]
  issues: readonly DiscordIssue[]
}>()

const components = defineModel<AnyComponent[]>({required: true})

const {allowed} = useComponentEditor()
const keyOf = useObjectKeys()
const offered = computed(() => offeredChildren(props.parent, allowed.value))
const locked = useEditorDisabled()
</script>

<template>
  <div class="flex flex-col gap-2">
    <DragList v-slot="{item, index}" :disabled="locked" :items="components" :key-fn="keyOf" @reorder="(from, to) => moved(components, from, to)">
      <ComponentBlock
          :issues="issues"
          :model-value="item"
          :path="[...path, index]"
          class="flex-1"
          @remove="components.splice(index, 1)"
          @update:model-value="components[index] = $event"
      />
    </DragList>
    <ComponentAddMenu :kinds="offered" @add="components.push(newComponent($event, allowed))"/>
  </div>
</template>
