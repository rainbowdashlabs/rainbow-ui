/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import type {Component} from 'vue'
import {appSetting} from '../util/appSetting'

const linkComponent = appSetting<Component | null>(null)

/**
 * Sets the component the kit draws links with, which takes a `to`: `NuxtLink`, which the Nuxt module
 * sets, or vue-router's `RouterLink`. Without one, links are plain anchors and `to` must be a string.
 */
export function setLinkComponent(component: Component | null) {
    linkComponent.set(component)
}

/** The component the kit draws links with, or null for plain anchors. */
export function useLinkComponent() {
    return linkComponent.get()
}
