/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {DEFAULT_THEME, type ThemeDefinition} from '../src/theme/themes'

/** A theme of the style guide's own, which shows how an app adds one through `theme.themes`. */
export const PLAYGROUND_THEME: ThemeDefinition = {
    label: 'Playground',
    colors: {
        ...DEFAULT_THEME.colors,
        light: {...DEFAULT_THEME.colors.light, primary: '#7f5af0', primaryAccent: '#5b3cc4'},
        dark: {...DEFAULT_THEME.colors.dark, primary: '#9d80ff', primaryAccent: '#7f5af0'},
    },
    supportedFeels: [...DEFAULT_THEME.supportedFeels],
}
