<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed, ref} from 'vue'
import IconButton from '../../components/button/IconButton.vue'
import SecondaryButton from '../../components/button/SecondaryButton.vue'
import DragList from '../../components/input/DragList.vue'
import LabelledField from '../../components/input/LabelledField.vue'
import TabBar from '../../components/navigation/TabBar.vue'
import type {EmbedBlock} from '../embedBlocks'
import {DISCORD_LIMITS} from '../limits'
import {parseEmbedMessage, type EmbedMessage} from '../payload'
import type {MentionContext} from '../types'
import {embedCharacters, embedMessageIssues} from '../validate'
import DiscordMarkdownField from './DiscordMarkdownField.vue'
import JsonPanel from './JsonPanel.vue'
import EmbedCard from './parts/EmbedCard.vue'
import {moved, useDraft, useObjectKeys} from './draft'
import {provideEditorDisabled} from './editorDisabled'
import {useEditorLabels, type DiscordEditorLabelsInput} from './editorLabels'
import {useIssues} from './issueText'

/**
 * Edits a message of content and up to ten embeds, as blocks or as JSON. Each embed is a stack of
 * blocks that can be added and taken away, the embeds and their fields can be reordered, and every
 * text counts against Discord's limit, marked at the block that breaks it. A block the app does not
 * allow, or content where it takes none, is marked too, whether it came in through the JSON view or
 * was there before.
 *
 * <p>The JSON view edits the same message: a text that reads as one replaces the blocks at once, and
 * JSON pasted from an external embed builder is read the same way. The preview is not part of the
 * editor; the app places a {@link DiscordEmbed} for each embed beside it.
 */
const props = defineProps<{
  /** The blocks the app offers; all of them when left out. */
  allowed?: readonly EmbedBlock[]
  /** Leaves out the message content, for an app that sends embeds only. */
  withoutContent?: boolean
  mentions?: MentionContext
  /** Texts to show in place of the kit's. */
  labels?: DiscordEditorLabelsInput
  /** Locks every field and block, for an app that is busy saving. */
  disabled?: boolean
}>()

const message = defineModel<EmbedMessage>({required: true})

const texts = useEditorLabels(() => props.labels)
const draft = useDraft(message)
const keyOf = useObjectKeys()
const view = ref('blocks')
const locked = provideEditorDisabled(() => props.disabled)

const allIssues = computed(() => embedMessageIssues(draft.value, {allowed: props.allowed, withoutContent: props.withoutContent}))
const marks = useIssues(() => allIssues.value)
const total = computed(() => draft.value.embeds.reduce((sum, embed) => sum + embedCharacters(embed), 0))
const full = computed(() => draft.value.embeds.length >= DISCORD_LIMITS.embeds)

const content = computed({
  get: () => draft.value.content ?? '',
  set: (value: string) => {
    if (value) draft.value.content = value
    else delete draft.value.content
  },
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
  <fieldset :disabled="disabled" class="m-0 flex min-w-0 flex-col gap-4 border-0 p-0" data-testid="embed-editor">
    <TabBar v-model="view" :tabs="tabs"/>

    <template v-if="view === 'blocks'">
      <LabelledField v-if="!withoutContent || draft.content" :error="marks.message('content')" :label="texts.content" hint>
        <DiscordMarkdownField v-model="content" :limit="DISCORD_LIMITS.content" :mentions="mentions"/>
      </LabelledField>

      <DragList v-slot="{item: embed, index}" :disabled="locked" :items="draft.embeds" :key-fn="keyOf" @reorder="(from, to) => moved(draft.embeds, from, to)">
        <div :class="marks.within('embeds', index) ? 'border-error' : 'border-(--border)'" class="flex flex-1 flex-col gap-2 rounded-theme border p-3">
          <div class="flex items-center justify-between">
            <span class="text-sm font-semibold">{{ texts.embed(index + 1) }}</span>
            <IconButton :data-testid="`embed-remove-${index}`" :icon="['fas', 'trash']" :label="texts.remove" @click="draft.embeds.splice(index, 1)"/>
          </div>
          <EmbedCard
              :allowed="allowed"
              :index="index"
              :issues="allIssues"
              :mentions="mentions"
              :model-value="embed"
              @update:model-value="draft.embeds[index] = $event"
          />
        </div>
      </DragList>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <SecondaryButton :disabled="full" data-testid="embed-add" @click="draft.embeds.push({description: ''})">
          {{ texts.addEmbed }}
        </SecondaryButton>
        <span :class="total > DISCORD_LIMITS.embedTotal ? 'text-error' : 'text-(--text-muted)'" class="text-xs tabular-nums" data-testid="embed-total">
          {{ texts.characters(total, DISCORD_LIMITS.embedTotal) }}
        </span>
      </div>
      <p v-if="marks.message('embeds')" class="text-xs text-error">{{ marks.message('embeds') }}</p>
    </template>

    <JsonPanel v-else v-model="draft" :parse="parseEmbedMessage"/>
  </fieldset>
</template>
