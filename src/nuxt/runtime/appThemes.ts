/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import type {ThemeDefinition} from '../../theme/themes'

/** The app's own themes from the public runtime config the module fills. */
export function appThemes(config: unknown): Record<string, ThemeDefinition> {
    const themes = (config as {themes?: unknown} | undefined)?.themes
    return themes && typeof themes === 'object' ? themes as Record<string, ThemeDefinition> : {}
}
