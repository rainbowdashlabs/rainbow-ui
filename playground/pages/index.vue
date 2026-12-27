<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
const {t} = useI18n()

const kitMessageKeys = ['close', 'cancel', 'confirm', 'loading'] as const
const colorTokens = ['primary', 'primary-accent', 'secondary', 'secondary-accent', 'info', 'info-accent', 'success', 'error', 'warning'] as const
</script>

<template>
  <main class="mx-auto max-w-5xl space-y-8 p-6">
    <header class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">{{ t('playground.title') }}</h1>
      <ThemeToggle/>
    </header>
    <p>{{ t('playground.intro') }}</p>

    <section class="space-y-2">
      <h2 class="text-lg font-semibold">{{ t('playground.messages') }}</h2>
      <ul class="list-disc pl-6">
        <li v-for="key in kitMessageKeys" :key="key">{{ t(`rui.common.${key}`) }}</li>
      </ul>
    </section>

    <section class="space-y-4">
      <h2 class="text-lg font-semibold">{{ t('playground.theme') }}</h2>
      <ThemeSelector/>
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
    </section>
  </main>
</template>
