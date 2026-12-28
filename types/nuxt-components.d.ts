/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/**
 * The part of an app's generated `#components` the kit's runtime imports. Nuxt generates the real
 * module inside every app; this declaration only serves the kit's own type check.
 */
declare module '#components' {
    export const NuxtLink: import('vue').Component
}
