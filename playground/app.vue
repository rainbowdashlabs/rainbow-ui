<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
const {t, locale, setLocale} = useI18n()

const pages = [
  {to: '/', key: 'overview'},
  {to: '/theme', key: 'theme'},
  {to: '/foundations', key: 'foundations'},
  {to: '/inputs', key: 'inputs'},
  {to: '/data', key: 'data'},
  {to: '/shell', key: 'shell'},
  {to: '/discord', key: 'discord'},
  {to: '/editors', key: 'editors'},
] as const
</script>

<template>
  <div class="min-h-screen">
    <header class="flex flex-wrap items-center gap-4 border-b border-(--border) px-6 py-3">
      <strong>{{ t('playground.title') }}</strong>
      <nav class="flex gap-3 text-sm">
        <BaseLink v-for="page in pages" :key="page.to" :to="page.to">{{ t(`playground.pages.${page.key}`) }}</BaseLink>
      </nav>
      <div class="ml-auto flex items-center gap-2">
        <SelectionToggleButton
          v-for="code in ['de', 'en'] as const"
          :key="code"
          :selected="locale === code"
          @toggle="setLocale(code)"
        >
          {{ code }}
        </SelectionToggleButton>
        <ThemeToggle/>
      </div>
    </header>
    <main class="mx-auto max-w-5xl space-y-8 p-6">
      <NuxtPage/>
    </main>
    <ToastContainer/>
  </div>
</template>
