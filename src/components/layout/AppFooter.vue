<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
/**
 * The strip at the foot of a page, for the app's links, imprint and version, laid out in a row that
 * wraps on a narrow screen.
 */
</script>

<template>
  <footer class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-(--border) px-4 py-3 text-xs text-(--text-muted)">
    <slot/>
  </footer>
</template>
