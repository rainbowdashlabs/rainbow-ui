<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import IconButton from '../../../components/button/IconButton.vue'
import SecondaryButton from '../../../components/button/SecondaryButton.vue'
import ColorInput from '../../../components/input/ColorInput.vue'
import DragList from '../../../components/input/DragList.vue'
import LabelledField from '../../../components/input/LabelledField.vue'
import TextInput from '../../../components/input/text/TextInput.vue'
import CheckboxInput from '../../../components/input/toggle/CheckboxInput.vue'
import DateTimeInput from '../../../components/input/datetime/DateTimeInput.vue'
import {DISCORD_LIMITS} from '../../limits'
import {colorOf, type Embed, type MentionContext} from '../../types'
import type {DiscordIssue} from '../../validate'
import DiscordMarkdownField from '../DiscordMarkdownField.vue'
import {EMBED_BLOCKS, hasBlock, type EmbedBlock} from '../../embedBlocks'
import {moved, useObjectKeys} from '../draft'
import {useEditorLabels} from '../editorLabels'
import {useIssues} from '../issueText'
import {instantToLocalInput, localInputToInstant} from '../../../components/input/datetime/localTime'
import {useHydrated} from '../../../composables/useHydrated'

/**
 * One embed as a stack of blocks: the ones it holds, each with a button that takes it away, and a
 * row that adds the ones it does not hold yet. The fields are their own list that can be reordered.
 * A block whose content Discord would refuse is marked where it stands.
 */
const props = defineProps<{
  /** Where the embed sits in the message, for the paths of the issues. */
  index: number
  issues: readonly DiscordIssue[]
  /** The blocks the app offers; all of them when left out. */
  allowed?: readonly EmbedBlock[]
  mentions?: MentionContext
}>()

const embed = defineModel<Embed>({required: true})

const labels = useEditorLabels()
const keyOf = useObjectKeys()
const marks = useIssues(() => props.issues)

const offered = computed(() => EMBED_BLOCKS.filter(block => !props.allowed || props.allowed.includes(block)))
const missing = computed(() => offered.value.filter(block => !hasBlock(embed.value, block)))

function nameOf(block: EmbedBlock): string {
  return labels.value.embedBlocks[block]
}

function add(block: EmbedBlock) {
  const value = embed.value
  switch (block) {
    case 'author': value.author = {name: ''}; break
    case 'title': value.title = ''; break
    case 'description': value.description = ''; break
    case 'color': value.color = 0x5865f2; break
    case 'fields': value.fields = [{name: '', value: ''}]; break
    case 'image': value.image = {url: ''}; break
    case 'thumbnail': value.thumbnail = {url: ''}; break
    case 'footer': value.footer = {text: ''}; break
    case 'timestamp': value.timestamp = new Date().toISOString(); break
  }
}

function remove(block: EmbedBlock) {
  const value = embed.value
  switch (block) {
    case 'author': delete value.author; break
    case 'title': delete value.title; delete value.url; break
    case 'description': delete value.description; break
    case 'color': delete value.color; break
    case 'fields': delete value.fields; break
    case 'image': delete value.image; break
    case 'thumbnail': delete value.thumbnail; break
    case 'footer': delete value.footer; break
    case 'timestamp': delete value.timestamp; break
  }
}

const hydrated = useHydrated()
const stamp = computed({
  get: () => hydrated.value ? instantToLocalInput(embed.value.timestamp) : '',
  set: (value: string) => {
    const instant = localInputToInstant(value)
    if (instant) embed.value.timestamp = instant
  },
})

const color = computed({
  get: () => colorOf(embed.value.color) ?? '#000000',
  set: (value: string) => { embed.value.color = Number.parseInt(value.slice(1), 16) },
})

const fieldsFull = computed(() => (embed.value.fields?.length ?? 0) >= DISCORD_LIMITS.embedFields)

function path(...rest: (string | number)[]): (string | number)[] {
  return ['embeds', props.index, ...rest]
}

/** Whether a block holds anything refused; the title's link belongs to the title. */
function blockInvalid(block: EmbedBlock): true | undefined {
  return marks.within(...path(block)) || (block === 'title' && marks.within(...path('url'))) || undefined
}

const optional = (value: string) => value || undefined
</script>

<template>
  <div class="flex flex-col gap-3">
    <section v-if="embed.author" :data-invalid="blockInvalid('author')" class="rui-embed-block">
      <header><span>{{ nameOf('author') }}</span><IconButton :icon="['fas', 'xmark']" :label="labels.remove" @click="remove('author')"/></header>
      <p v-if="marks.message(...path('author'))" class="text-xs text-error">{{ marks.message(...path('author')) }}</p>
      <LabelledField :error="marks.message(...path('author', 'name'))" :label="labels.fieldName">
        <DiscordMarkdownField v-model="embed.author.name" :limit="DISCORD_LIMITS.authorName" inline/>
      </LabelledField>
      <LabelledField :error="marks.message(...path('author', 'url'))" :label="labels.link" hint>
        <TextInput :model-value="embed.author.url ?? ''" type="url" @update:model-value="embed.author.url = optional($event ?? '')"/>
      </LabelledField>
      <LabelledField :error="marks.message(...path('author', 'icon_url'))" :label="labels.iconUrl" hint>
        <TextInput :model-value="embed.author.icon_url ?? ''" type="url" @update:model-value="embed.author.icon_url = optional($event ?? '')"/>
      </LabelledField>
    </section>

    <section v-if="embed.title !== undefined" :data-invalid="blockInvalid('title')" class="rui-embed-block">
      <header><span>{{ nameOf('title') }}</span><IconButton :icon="['fas', 'xmark']" :label="labels.remove" @click="remove('title')"/></header>
      <LabelledField :error="marks.message(...path('title'))" :label="nameOf('title')">
        <DiscordMarkdownField v-model="embed.title" :limit="DISCORD_LIMITS.embedTitle" :mentions="mentions" inline/>
      </LabelledField>
      <LabelledField :error="marks.message(...path('url'))" :label="labels.link" hint>
        <TextInput :model-value="embed.url ?? ''" type="url" @update:model-value="embed.url = optional($event ?? '')"/>
      </LabelledField>
    </section>

    <section v-if="embed.description !== undefined" :data-invalid="blockInvalid('description')" class="rui-embed-block">
      <header><span>{{ nameOf('description') }}</span><IconButton :icon="['fas', 'xmark']" :label="labels.remove" @click="remove('description')"/></header>
      <LabelledField :error="marks.message(...path('description'))" :label="nameOf('description')">
        <DiscordMarkdownField v-model="embed.description" :limit="DISCORD_LIMITS.embedDescription" :mentions="mentions" :rows="5"/>
      </LabelledField>
    </section>

    <section v-if="embed.color !== undefined" :data-invalid="blockInvalid('color')" class="rui-embed-block">
      <header><span>{{ nameOf('color') }}</span><IconButton :icon="['fas', 'xmark']" :label="labels.remove" @click="remove('color')"/></header>
      <p v-if="marks.message(...path('color'))" class="text-xs text-error">{{ marks.message(...path('color')) }}</p>
      <ColorInput v-model="color"/>
    </section>

    <section v-if="embed.fields" :data-invalid="blockInvalid('fields')" class="rui-embed-block">
      <header><span>{{ nameOf('fields') }}</span><IconButton :icon="['fas', 'xmark']" :label="labels.remove" @click="remove('fields')"/></header>
      <p v-if="marks.message(...path('fields'))" class="text-xs text-error">{{ marks.message(...path('fields')) }}</p>
      <DragList v-slot="{item: field, index: fieldIndex}" :items="embed.fields" :key-fn="keyOf" @reorder="(from, to) => moved(embed.fields!, from, to)">
        <div class="flex flex-1 flex-col gap-2" :data-invalid="marks.within(...path('fields', fieldIndex)) || undefined">
          <LabelledField :error="marks.message(...path('fields', fieldIndex, 'name'))" :label="labels.fieldName">
            <DiscordMarkdownField v-model="field.name" :limit="DISCORD_LIMITS.fieldName" inline/>
          </LabelledField>
          <LabelledField :error="marks.message(...path('fields', fieldIndex, 'value'))" :label="labels.fieldValue">
            <DiscordMarkdownField v-model="field.value" :limit="DISCORD_LIMITS.fieldValue" :mentions="mentions"/>
          </LabelledField>
          <div class="flex items-center justify-between">
            <label class="flex items-center gap-2 text-sm">
              <CheckboxInput :model-value="!!field.inline" @update:model-value="field.inline = $event || undefined"/>
              {{ labels.inline }}
            </label>
            <IconButton :icon="['fas', 'trash']" :label="labels.remove" @click="embed.fields!.splice(fieldIndex, 1)"/>
          </div>
        </div>
      </DragList>
      <SecondaryButton :disabled="fieldsFull" class="self-start" data-testid="embed-add-field" @click="embed.fields!.push({name: '', value: ''})">
        {{ labels.addField }}
      </SecondaryButton>
    </section>

    <section v-if="embed.image" :data-invalid="blockInvalid('image')" class="rui-embed-block">
      <header><span>{{ nameOf('image') }}</span><IconButton :icon="['fas', 'xmark']" :label="labels.remove" @click="remove('image')"/></header>
      <p v-if="marks.message(...path('image'))" class="text-xs text-error">{{ marks.message(...path('image')) }}</p>
      <LabelledField :error="marks.message(...path('image', 'url'))" :label="labels.url">
        <TextInput v-model="embed.image.url" data-testid="embed-image-url" type="url"/>
      </LabelledField>
    </section>

    <section v-if="embed.thumbnail" :data-invalid="blockInvalid('thumbnail')" class="rui-embed-block">
      <header><span>{{ nameOf('thumbnail') }}</span><IconButton :icon="['fas', 'xmark']" :label="labels.remove" @click="remove('thumbnail')"/></header>
      <p v-if="marks.message(...path('thumbnail'))" class="text-xs text-error">{{ marks.message(...path('thumbnail')) }}</p>
      <LabelledField :error="marks.message(...path('thumbnail', 'url'))" :label="labels.url">
        <TextInput v-model="embed.thumbnail.url" type="url"/>
      </LabelledField>
    </section>

    <section v-if="embed.footer" :data-invalid="blockInvalid('footer')" class="rui-embed-block">
      <header><span>{{ nameOf('footer') }}</span><IconButton :icon="['fas', 'xmark']" :label="labels.remove" @click="remove('footer')"/></header>
      <p v-if="marks.message(...path('footer'))" class="text-xs text-error">{{ marks.message(...path('footer')) }}</p>
      <LabelledField :error="marks.message(...path('footer', 'text'))" :label="labels.footerText">
        <DiscordMarkdownField v-model="embed.footer.text" :limit="DISCORD_LIMITS.footerText" inline/>
      </LabelledField>
      <LabelledField :error="marks.message(...path('footer', 'icon_url'))" :label="labels.iconUrl" hint>
        <TextInput :model-value="embed.footer.icon_url ?? ''" type="url" @update:model-value="embed.footer.icon_url = optional($event ?? '')"/>
      </LabelledField>
    </section>

    <section v-if="embed.timestamp !== undefined" :data-invalid="blockInvalid('timestamp')" class="rui-embed-block">
      <header><span>{{ nameOf('timestamp') }}</span><IconButton :icon="['fas', 'xmark']" :label="labels.remove" @click="remove('timestamp')"/></header>
      <p v-if="marks.message(...path('timestamp'))" class="text-xs text-error">{{ marks.message(...path('timestamp')) }}</p>
      <DateTimeInput v-model="stamp"/>
    </section>

    <p v-if="marks.message(...path())" class="text-xs text-error">{{ marks.message(...path()) }}</p>

    <div v-if="missing.length" class="flex flex-wrap gap-1" data-testid="embed-add-blocks">
      <SecondaryButton v-for="block in missing" :key="block" :data-testid="`embed-add-${block}`" compact @click="add(block)">
        + {{ nameOf(block) }}
      </SecondaryButton>
    </div>
  </div>
</template>

<style scoped>
.rui-embed-block {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-radius: var(--radius-theme);
  border: 1px solid var(--border);
  padding: 0.75rem;
}

.rui-embed-block[data-invalid] {
  border-color: var(--color-error);
}

.rui-embed-block > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.875rem;
  font-weight: 600;
}
</style>
