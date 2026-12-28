<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import AppIcon from '../components/icon/AppIcon.vue'
import {safeExternalUrl} from '../util/safeUrl'
import DiscordMarkdown from './DiscordMarkdown.vue'
import {customEmojiUrl} from './emojiData'
import SpoilerCover from './parts/SpoilerCover.vue'
import {ButtonStyle, colorOf, ComponentType, type AnyComponent, type ButtonComponent, type MentionContext} from './types'

/**
 * One Components V2 component and what it holds, drawn as Discord draws it. A button that sends an
 * interaction to the bot is drawn but does nothing; a link button opens its address in a new tab
 * where that is a web address; a file is a placeholder, since the kit never loads attachments.
 * Pictures load only from web addresses, and a container or picture marked as a spoiler stays
 * covered until the reader opens it.
 */
const props = defineProps<{
  component: AnyComponent
  mentions?: MentionContext
  /** Text of a file placeholder; the kit's text when left out. */
  fileLabel?: string
  /** Text of a spoiler's cover; the kit's text when left out. */
  spoilerLabel?: string
}>()

const {t} = useI18n()

const BUTTON_CLASSES: Record<number, string> = {
  [ButtonStyle.PRIMARY]: 'bg-[#5865f2] text-white',
  [ButtonStyle.SECONDARY]: 'bg-(--border) text-(--text)',
  [ButtonStyle.SUCCESS]: 'bg-[#248046] text-white',
  [ButtonStyle.DANGER]: 'bg-[#da373c] text-white',
  [ButtonStyle.LINK]: 'bg-(--border) text-(--text)',
}

const accent = computed(() => props.component.type === ComponentType.CONTAINER ? colorOf(props.component.accent_color) : null)

function buttonClass(button: ButtonComponent): string {
  return BUTTON_CLASSES[button.style] ?? BUTTON_CLASSES[ButtonStyle.SECONDARY]!
}

const childProps = computed(() => ({mentions: props.mentions, fileLabel: props.fileLabel, spoilerLabel: props.spoilerLabel}))

const galleryColumns = computed(() => {
  if (props.component.type !== ComponentType.MEDIA_GALLERY) return ''
  const count = props.component.items.length
  return count === 1 ? 'grid-cols-1' : count === 2 || count === 4 ? 'grid-cols-2' : 'grid-cols-3'
})
</script>

<template>
  <SpoilerCover v-if="component.type === ComponentType.CONTAINER" :label="spoilerLabel" :spoiler="!!component.spoiler" class="max-w-[600px] rounded-lg">
    <div
        :style="{borderLeftColor: accent ?? 'transparent'}"
        class="flex max-w-[600px] flex-col gap-2 rounded-lg border border-(--border) border-l-4 bg-(--bg-accent) p-4"
        data-testid="discord-container"
    >
      <DiscordComponent v-for="(child, index) in component.components" :key="index" v-bind="childProps" :component="child"/>
    </div>
  </SpoilerCover>

  <DiscordMarkdown v-else-if="component.type === ComponentType.TEXT_DISPLAY" :content="component.content" :mentions="mentions" :spoiler-label="spoilerLabel"/>

  <div v-else-if="component.type === ComponentType.SECTION" class="flex items-start gap-3">
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <DiscordMarkdown v-for="(text, index) in component.components" :key="index" :content="text.content" :mentions="mentions" :spoiler-label="spoilerLabel"/>
    </div>
    <DiscordComponent v-bind="childProps" :component="component.accessory"/>
  </div>

  <SpoilerCover v-else-if="component.type === ComponentType.THUMBNAIL" :label="spoilerLabel" :spoiler="!!component.spoiler" class="h-20 w-20 shrink-0 rounded">
    <img v-if="safeExternalUrl(component.media.url)" :alt="component.description ?? ''" :src="safeExternalUrl(component.media.url)" class="h-20 w-20 shrink-0 rounded object-cover"/>
    <span v-else class="block h-20 w-20 shrink-0 rounded bg-(--border)"/>
  </SpoilerCover>

  <div v-else-if="component.type === ComponentType.MEDIA_GALLERY" :class="galleryColumns" class="grid max-w-[520px] gap-1">
    <SpoilerCover v-for="(item, index) in component.items" :key="index" :label="spoilerLabel" :spoiler="!!item.spoiler" class="rounded">
      <img v-if="safeExternalUrl(item.media.url)" :alt="item.description ?? ''" :src="safeExternalUrl(item.media.url)" class="aspect-square w-full rounded object-cover"/>
      <span v-else class="block aspect-square w-full rounded bg-(--border)"/>
    </SpoilerCover>
  </div>

  <div v-else-if="component.type === ComponentType.FILE" class="flex items-center gap-2 rounded border border-(--border) p-3 text-sm text-(--text-muted)">
    <AppIcon :icon="['fas', 'file']" aria-hidden="true"/>
    <span>{{ fileLabel ?? t('rui.discord.file') }}</span>
  </div>

  <hr
      v-else-if="component.type === ComponentType.SEPARATOR"
      :class="[component.divider === false ? 'border-transparent' : 'border-(--border)', component.spacing === 2 ? 'my-4' : 'my-1']"
  />

  <div v-else-if="component.type === ComponentType.ACTION_ROW" class="flex flex-wrap gap-2">
    <DiscordComponent v-for="(child, index) in component.components" :key="index" v-bind="childProps" :component="child"/>
  </div>

  <template v-else-if="component.type === ComponentType.BUTTON">
    <a
        v-if="component.style === ButtonStyle.LINK && safeExternalUrl(component.url) && !component.disabled"
        :class="buttonClass(component)"
        :href="safeExternalUrl(component.url)"
        class="inline-flex items-center gap-1.5 rounded px-4 py-1.5 text-sm font-medium no-underline"
        rel="external noopener noreferrer"
        target="_blank"
    >
      <img v-if="component.emoji?.id" :src="customEmojiUrl({id: component.emoji.id, animated: component.emoji.animated})" alt="" class="h-4 w-4 object-contain"/>
      <span v-else-if="component.emoji?.name">{{ component.emoji.name }}</span>
      <span>{{ component.label }}</span>
      <AppIcon :icon="['fas', 'arrow-up-right-from-square']" aria-hidden="true" class="h-3 w-3"/>
    </a>
    <span
        v-else
        :class="[buttonClass(component), component.disabled ? 'opacity-50' : '']"
        class="inline-flex items-center gap-1.5 rounded px-4 py-1.5 text-sm font-medium"
    >
      <img v-if="component.emoji?.id" :src="customEmojiUrl({id: component.emoji.id, animated: component.emoji.animated})" alt="" class="h-4 w-4 object-contain"/>
      <span v-else-if="component.emoji?.name">{{ component.emoji.name }}</span>
      <span>{{ component.label }}</span>
    </span>
  </template>
</template>
