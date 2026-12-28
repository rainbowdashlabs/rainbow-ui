<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import type {RouteLocationRaw} from 'vue-router'
import {useLinkComponent} from '../../composables/linkComponent'

/**
 * A link to a page of the app, drawn with the link component the app set, or as a plain anchor
 * where it set none. An external address is always a plain anchor; a caller adds `target` itself.
 */
const props = defineProps<{
  /** The page, as a route or an address. */
  to: RouteLocationRaw
}>()

const link = useLinkComponent()

function isExternal(to: RouteLocationRaw): to is string {
  return typeof to === 'string' && /^[a-z][a-z\d+.-]*:/i.test(to)
}
</script>

<template>
  <a v-if="isExternal(props.to)" :href="props.to"><slot/></a>
  <component :is="link" v-else-if="link" :to="props.to"><slot/></component>
  <a v-else :href="typeof props.to === 'string' ? props.to : undefined"><slot/></a>
</template>
