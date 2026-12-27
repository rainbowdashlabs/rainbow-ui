<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import {renderMarkdown} from './markdown'

/**
 * Rendered text in the kit's typography, the same in light and dark mode: `markdown` rendered and
 * sanitised, `html` the app has already sanitised, or whatever the slot holds.
 *
 * <p>The HTML is set on the component's own element. A `v-html` on the component itself would
 * never reach the server-rendered page.
 *
 * <p>Paragraphs stand as close as in an editor: the typography plugin's own spacing left a gap
 * between two paragraphs that read like an empty line.
 */
const props = defineProps<{
  /** Markdown to render. Its HTML is sanitised, so text from readers is safe here. */
  markdown?: string
  /** HTML to show as it is; the app sanitises it first. Ignored when `markdown` is given. */
  html?: string
}>()

const rendered = computed(() => props.markdown !== undefined ? renderMarkdown(props.markdown) : props.html ?? null)
</script>

<template>
  <div v-if="rendered !== null" class="prose prose-sm max-w-none leading-[1.6] prose-p:my-2 prose-p:leading-[1.6] dark:prose-invert" v-html="rendered"/>
  <div v-else class="prose prose-sm max-w-none leading-[1.6] prose-p:my-2 prose-p:leading-[1.6] dark:prose-invert">
    <slot/>
  </div>
</template>
