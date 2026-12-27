<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {usePageHeading} from './shell'

/**
 * The content of one page inside a {@link SidebarLayout}, with the padding every page shares. Its
 * title and subtitle go into the frame's header while the page is shown.
 */
const props = defineProps<{
  title: string
  subtitle?: string
}>()

usePageHeading(() => props.title, () => props.subtitle)
</script>

<template>
  <div class="p-4 sm:p-6">
    <slot/>
  </div>
</template>
