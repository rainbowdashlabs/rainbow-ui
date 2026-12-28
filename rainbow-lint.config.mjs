/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** What the script linters read in the kit: its sources, the lint preset, the tests and the playground. */
export default {
    duplication: '.jscpd.json',
    standalone: true,
    headers: true,
    sources: [
        {path: 'src', extensions: ['.ts', '.vue']},
        {path: 'lint', extensions: ['.mjs', '.ts']},
        {path: 'test', extensions: ['.ts']},
        {path: 'playground', extensions: ['.ts', '.vue']},
        {path: 'eslint.config.mjs', extensions: null},
        {path: 'rainbow-lint.config.mjs', extensions: null},
        {path: 'vitest.config.ts', extensions: null},
    ],
    text: [
        {path: 'src', extensions: ['.css']},
        {path: 'README.md', extensions: null},
    ],
    icons: {plugins: ['playground/plugins/icons.ts'], sources: [{path: 'src', extensions: ['.ts', '.vue']}, {path: 'playground', extensions: ['.ts', '.vue']}]},
}
