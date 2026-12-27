<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import SecondaryButton from '../../../components/button/SecondaryButton.vue'
import type {ComponentKind} from '../../validate'
import {sizeOf} from '../componentBlocks'
import {useComponentEditor} from '../componentContext'
import {useEditorLabels} from '../editorLabels'

/**
 * A row of buttons, one per kind that may be added here. A kind whose new component would not fit
 * into the room the message has left is disabled, as are all of them where the place is `full`.
 */
defineProps<{
  kinds: readonly ComponentKind[]
  full?: boolean
}>()

const emit = defineEmits<{
  add: [kind: ComponentKind]
}>()

const {allowed, room} = useComponentEditor()
const labels = useEditorLabels()
</script>

<template>
  <div v-if="kinds.length" class="flex flex-wrap gap-1" data-testid="component-add">
    <SecondaryButton
        v-for="kind in kinds"
        :key="kind"
        :data-testid="`component-add-${kind}`"
        :disabled="full || sizeOf(kind, allowed) > room"
        compact
        @click="emit('add', kind)"
    >
      + {{ labels.kinds[kind] }}
    </SecondaryButton>
  </div>
</template>
