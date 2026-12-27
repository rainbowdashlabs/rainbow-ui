<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import type {ComponentKind, EmbedMessage, TopLevelComponent} from '../../src/discord'
import {DISCORD_SAMPLES} from '../samples/discord'

const {t, locale} = useI18n()

const sample = computed(() => DISCORD_SAMPLES[locale.value] ?? DISCORD_SAMPLES.en!)
const mentions = computed(() => ({users: sample.value.users, roles: sample.value.roles, channels: sample.value.channels}))
const message = ref<EmbedMessage>({content: '', embeds: [structuredClone(toRaw(sample.value.embed))]})
const components = ref<TopLevelComponent[]>(structuredClone(toRaw(sample.value.components)))
const restricted = ref(false)
const allowed = computed<ComponentKind[] | undefined>(() => restricted.value
  ? ['container', 'textDisplay', 'section', 'thumbnail', 'mediaGallery', 'separator', 'actionRow', 'linkButton']
  : undefined)
</script>

<template>
  <PageHeader>{{ t('playground.pages.editors') }}</PageHeader>

  <PlaygroundSection :title="t('playground.groups.embedEditor')">
    <div class="grid gap-4 lg:grid-cols-2">
      <EmbedEditor v-model="message" :mentions="mentions"/>
      <DiscordSurface class="flex flex-col gap-2">
        <DiscordMessage :author="sample.users[1]!" timestamp="2026-12-24T18:00:00Z">
          <DiscordMarkdown v-if="message.content" :content="message.content" :mentions="mentions"/>
          <DiscordEmbed v-for="(embed, index) in message.embeds" :key="index" :embed="embed" :mentions="mentions"/>
        </DiscordMessage>
      </DiscordSurface>
    </div>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.componentsEditor')">
    <label class="flex items-center gap-2 text-sm">
      <CheckboxInput v-model="restricted"/>
      {{ t('playground.editors.restricted') }}
    </label>
    <div class="grid gap-4 lg:grid-cols-2">
      <ComponentsEditor v-model="components" :allowed="allowed" :reserved="restricted ? 1 : 0"/>
      <DiscordSurface>
        <DiscordMessage :author="sample.users[1]!" timestamp="2026-12-24T18:01:00Z">
          <DiscordComponents :components="components" :mentions="mentions"/>
        </DiscordMessage>
      </DiscordSurface>
    </div>
  </PlaygroundSection>
</template>
