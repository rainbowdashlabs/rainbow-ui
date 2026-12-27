<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
/**
 * One group of components on a playground page, under its heading.
 */
defineProps<{
  title: string
}>()
</script>

<template>
  <section class="space-y-3">
    <SectionHeader>{{ title }}</SectionHeader>
    <div class="space-y-3">
      <slot/>
    </div>
  </section>
</template>
