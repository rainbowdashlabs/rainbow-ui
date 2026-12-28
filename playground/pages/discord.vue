<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {DISCORD_SAMPLES} from '../samples/discord'

const {t, locale} = useI18n()

const sample = computed(() => DISCORD_SAMPLES[locale.value] ?? DISCORD_SAMPLES.en!)
const mentions = computed(() => ({users: sample.value.users, roles: sample.value.roles, channels: sample.value.channels}))
const guild = ref('1')
const channel = ref('303')
const role = ref('')
const emoji = ref('')
const look = ref<'page' | 'light' | 'dark'>('page')
const looks = computed(() => [
  {value: 'page', label: t('playground.discord.lookPage')},
  {value: 'light', label: t('playground.discord.lookLight')},
  {value: 'dark', label: t('playground.discord.lookDark')},
])
</script>

<template>
  <PageHeader>{{ t('playground.pages.discord') }}</PageHeader>

  <PlaygroundSection :title="t('playground.groups.pickers')">
    <div class="flex flex-wrap items-start gap-4">
      <GuildSwitcher :current="guild" :guilds="sample.guilds" @switch="guild = $event"/>
      <div class="w-64">
        <ChannelSelect v-model="channel" :channels="sample.channels" :none-label="t('playground.discord.noChannel')"/>
      </div>
      <RoleSelect v-model="role" :above-position="9" :roles="sample.roles" clearable/>
      <EmojiPicker v-model="emoji"/>
    </div>
    <p class="text-sm">
      <ChannelMention :id="channel" :channel="sample.channels.find(entry => entry.id === channel)"/>
      <RoleMention v-if="role" :id="role" :role="sample.roles.find(entry => entry.id === role)"/>
      <UserMention id="100" :user="sample.users[0]"/>
      <span v-if="emoji">{{ emoji }}</span>
    </p>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.messages')">
    <LabelledField :label="t('playground.discord.look')">
      <SelectInput v-model="look">
        <option v-for="option in looks" :key="option.value" :value="option.value">{{ option.label }}</option>
      </SelectInput>
    </LabelledField>
    <DiscordSurface :theme="look" class="flex flex-col gap-4">
      <DiscordMessage :author="sample.users[0]!" timestamp="2026-12-24T17:58:00Z">
        <DiscordMarkdown :content="sample.markdown" :mentions="mentions"/>
      </DiscordMessage>
      <DiscordMessage :author="sample.users[1]!" timestamp="2026-12-24T18:00:00Z">
        <DiscordEmbed :embed="sample.embed" :mentions="mentions"/>
      </DiscordMessage>
      <DiscordMessage :author="sample.users[1]!" timestamp="2026-12-24T18:01:00Z">
        <DiscordComponents :components="sample.components" :mentions="mentions"/>
      </DiscordMessage>
    </DiscordSurface>
  </PlaygroundSection>
</template>
