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
  <PageHeader>{{ t('playground.title') }}</PageHeader>
  <p>{{ t('playground.intro') }}</p>
  <PlaygroundSection :title="t('playground.messages')">
    <BulletList>
      <li v-for="key in kitMessageKeys" :key="key">{{ t(`rui.common.${key}`) }}</li>
    </BulletList>
  </PlaygroundSection>
</template>
