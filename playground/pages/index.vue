<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
const {t} = useI18n()

const kitMessageKeys = ['close', 'cancel', 'confirm', 'loading'] as const
</script>

<template>
  <main class="mx-auto max-w-5xl space-y-4 p-6">
    <h1 class="text-2xl font-bold">{{ t('playground.title') }}</h1>
    <p>{{ t('playground.intro') }}</p>
    <section class="space-y-2">
      <h2 class="text-lg font-semibold">{{ t('playground.messages') }}</h2>
      <ul class="list-disc pl-6">
        <li v-for="key in kitMessageKeys" :key="key">{{ t(`rui.common.${key}`) }}</li>
      </ul>
    </section>
  </main>
</template>
