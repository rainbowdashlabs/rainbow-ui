<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import type {NavEntry} from '../../src'
const {t} = useI18n()
const route = useRoute()

const entries = computed<NavEntry[]>(() => [
  {kind: 'link', key: 'overview', label: t('playground.pages.overview'), to: '/', icon: ['fas', 'circle-info']},
  {kind: 'link', key: 'shell', label: t('playground.pages.shell'), to: '/shell', icon: ['fas', 'bars'], badge: 2},
  {
    kind: 'group', key: 'kit', label: t('playground.shell.kit'), icon: ['fas', 'tag'], links: [
      {kind: 'link', key: 'theme', label: t('playground.pages.theme'), to: '/theme'},
      {kind: 'link', key: 'inputs', label: t('playground.pages.inputs'), to: '/inputs'},
      {kind: 'link', key: 'data', label: t('playground.pages.data'), to: '/data'},
    ],
  },
])
</script>

<template>
  <SidebarLayout :title="t('playground.title')">
    <template #brand="{collapsed}">
      <strong :class="collapsed ? 'lg:hidden' : ''">{{ t('playground.title') }}</strong>
    </template>
    <template #sidebar="{close, collapsed}">
      <NavSidebar :entries="entries" :current-path="route.path" :collapsed="collapsed" @navigate="close"/>
    </template>
    <template #header>
      <LocaleSwitcher/>
      <AccountMenu :name="t('playground.sample.user')" logout>
        <DropdownMenuItem :icon="['fas', 'user']" to="/shell">{{ t('playground.shell.profile') }}</DropdownMenuItem>
      </AccountMenu>
    </template>
    <ViewContent :title="t('playground.pages.shell')" :subtitle="t('playground.shell.subtitle')">
      <p>{{ t('playground.shell.body') }}</p>
    </ViewContent>
    <template #footer>
      <span>rainbow-ui</span>
      <AppLink href="/">{{ t('playground.pages.overview') }}</AppLink>
    </template>
  </SidebarLayout>
</template>
