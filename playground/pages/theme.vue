<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
const {t} = useI18n()

const colorTokens = ['primary', 'primary-accent', 'secondary', 'secondary-accent', 'info', 'info-accent', 'success', 'error', 'warning'] as const
</script>

<template>
  <PageHeader>{{ t('playground.pages.theme') }}</PageHeader>
  <PlaygroundSection :title="t('playground.theme')">
    <ThemeSelector/>
  </PlaygroundSection>
  <PlaygroundSection :title="t('playground.tokens')">
    <div class="grid grid-cols-3 gap-2 sm:grid-cols-5">
      <div
        v-for="token in colorTokens"
        :key="token"
        :style="{background: `var(--color-${token})`, color: `var(--color-${token}-text, var(--text))`}"
        class="rounded-theme p-3 text-xs"
      >
        {{ token }}
      </div>
    </div>
    <div class="rui-light-area rounded-theme border border-(--border) p-4">{{ t('playground.lightArea') }}</div>
  </PlaygroundSection>
</template>
