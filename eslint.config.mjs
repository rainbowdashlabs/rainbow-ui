/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {rainbowEslint} from './lint/eslint.mjs'

const MARKDOWN = 'src/components/display/markdown.ts'

export default [
    ...await rainbowEslint({
        catalogues: {de: 'src/i18n/de.ts', en: 'src/i18n/en.ts'},
        ignores: ['playground/**', 'types/**'],
        nodeFiles: ['lint/**/*.mjs', 'lint/**/*.ts', 'vitest.config.ts', 'test/**/*.ts'],
        rawControls: [
            'discord/ChannelSelect.vue',
            'discord/RoleSelect.vue',
            'discord/EmojiPicker.vue',
            'discord/parts',
            'discord/editor/DiscordMarkdownField.vue',
            'discord/editor/JsonPanel.vue',
        ],
        sanitisedHtml: ['src/components/display/ProseContent.vue'],
    }),
    {name: 'rainbow-ui/markdown', files: [MARKDOWN], rules: {'no-restricted-imports': 'off'}},
    {
        name: 'rainbow-ui/discord-text',
        files: ['src/discord/**/*.vue'],
        rules: {'vuejs-accessibility/anchor-has-content': ['error', {accessibleChildren: ['DiscordMarkdown']}]},
    },
]
