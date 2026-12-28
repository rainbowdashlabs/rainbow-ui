/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/**
 * A theme endpoint as an app's backend serves it, used when the playground runs with
 * `NUXT_RAINBOW_UI_BACKEND_URL` pointing at itself.
 */
export default defineEventHandler(() => ({
    defaultTheme: 'transistor',
    enabledThemes: ['transistor', 'ember', 'midnight', 'forest', 'ocean'],
}))
