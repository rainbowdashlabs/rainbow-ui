<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {computed} from 'vue'
import type {RouteLocationRaw} from 'vue-router'
import AppIcon from '../icon/AppIcon.vue'
import {safeExternalUrl} from '../../util/safeUrl'
import BaseLink from './BaseLink.vue'

/**
 * A text link, led by an icon where one is given. A link within the site navigates without reloading the
 * page. An `external` one leaves the site: `rel` marks it external and sends neither an opener nor a
 * referrer along, and it opens in a new tab unless `sameTab` keeps it in this one.
 *
 * <p>An external address leads somewhere only when it is a text starting with `http:`, `https:` or
 * `mailto:`; anything else, such as a `javascript:` address from a reader, is shown without a target.
 */
const props = defineProps<{
  href: RouteLocationRaw
  icon?: string[]
  external?: boolean
  sameTab?: boolean
}>()

const externalHref = computed(() => safeExternalUrl(props.href, true))

const LINK_CLASSES = 'inline-flex items-center gap-1.5 text-(--link) hover:underline'
</script>

<template>
  <a
      v-if="external"
      :href="externalHref"
      rel="external noopener noreferrer"
      :target="sameTab ? undefined : '_blank'"
      :class="LINK_CLASSES"
  >
    <AppIcon v-if="icon" :icon="icon" aria-hidden="true" class="shrink-0"/>
    <slot/>
  </a>
  <BaseLink v-else :to="href" :class="LINK_CLASSES">
    <AppIcon v-if="icon" :icon="icon" aria-hidden="true" class="shrink-0"/>
    <slot/>
  </BaseLink>
</template>
