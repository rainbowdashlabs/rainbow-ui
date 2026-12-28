<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import AppIcon from '../icon/AppIcon.vue'
defineProps<{
  icon: [string, string]
}>()
</script>

<template>
  <AppIcon :icon="icon" class="text-4xl text-primary mb-3"/>
</template>
