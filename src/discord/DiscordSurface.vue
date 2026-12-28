<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'

/**
 * The background of a Discord channel in Discord's own colours, for previews that should look the
 * way the message will in the client. `light` and `dark` set the look whatever the page's colour
 * scheme; `page` follows the page.
 *
 * <p>The colours are set as the kit's tokens, so every Discord renderer inside picks them up.
 */
const props = withDefaults(defineProps<{
  theme?: 'page' | 'light' | 'dark'
}>(), {theme: 'page'})

const classes = computed(() => {
  if (props.theme === 'light') return 'rui-light-area rui-discord-light'
  if (props.theme === 'dark') return 'dark rui-discord-dark'
  return 'rui-discord-page'
})
</script>

<template>
  <div :class="classes" class="rui-discord-surface rounded-theme p-3 text-sm" data-testid="discord-surface">
    <slot/>
  </div>
</template>

<style scoped>
.rui-discord-surface {
  background: var(--bg);
  color: var(--text);
}

.rui-discord-light,
.rui-discord-page {
  --bg: #ffffff;
  --bg-accent: #f2f3f5;
  --text: #313338;
  --text-muted: #5c5e66;
  --border: #e3e5e8;
  --link: #006ce7;
}

.rui-discord-dark,
.rui-discord-page:where(.dark *):not(:where(.rui-light-area *)) {
  --bg: #313338;
  --bg-accent: #2b2d31;
  --text: #dbdee1;
  --text-muted: #949ba4;
  --border: #3f4147;
  --link: #00a8fc;
}
</style>
