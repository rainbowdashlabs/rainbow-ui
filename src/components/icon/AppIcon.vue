<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {FontAwesomeIcon} from '@fortawesome/vue-fontawesome'
import {computed} from 'vue'
import {type IconSet, iconSetOf, phosphorComponentOf} from '../../icons'

/**
 * One icon, drawn from the set its prefix marks.
 *
 * <p>The prefix decides: `fas` and `fab` are FontAwesome, drawn from the icons registered in its
 * library, `ph` is Phosphor and refers to a component the app registered through Phosphor's Vue plugin;
 * the kit bundles no Phosphor icons. A stored name is taken as it stands, prefix and all.
 *
 * <p>Phosphor is asked for its `fill` weight, because it stands beside FontAwesome's solid icons.
 * One root element, so the height and width a caller passes reach the icon.
 */
const props = defineProps<{
  /** A pair such as `['fas', 'check']` or `['ph', <name>]`, a stored `ph:<name>`, or a bare FontAwesome name. */
  icon: string | string[]
}>()

const named = computed<{set: IconSet; name: string}>(() => {
  const icon = props.icon
  if (!Array.isArray(icon)) return iconSetOf(icon)
  return {set: (icon[0] ?? 'fas') as IconSet, name: icon[1] ?? ''}
})

const phosphorComponent = computed(() =>
  named.value.set === 'ph' ? phosphorComponentOf(named.value.name) : null)

const fontAwesomeIcon = computed(() => [named.value.set, named.value.name] as [string, string])
</script>

<template>
  <component :is="phosphorComponent" v-if="phosphorComponent" weight="fill"/>
  <FontAwesomeIcon v-else :icon="fontAwesomeIcon"/>
</template>
