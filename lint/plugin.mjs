/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import noPluralMessages from './i18n/no-plural-messages.mjs'
import sameKeys from './i18n/same-keys.mjs'
import unusedKeys from './i18n/unused-keys.mjs'
import buttonRow from './rules/button-row.mjs'
import confirmThroughComposable from './rules/confirm-through-composable.mjs'
import iconRowMenu from './rules/icon-row-menu.mjs'
import maxFunctionLines from './rules/max-function-lines.mjs'
import noDeadButtonSize from './rules/no-dead-button-size.mjs'
import noModuleState from './rules/no-module-state.mjs'
import noStackedInlineText from './rules/no-stacked-inline-text.mjs'
import pageTitle from './rules/page-title.mjs'
import repeatedClassPattern from './rules/repeated-class-pattern.mjs'
import rowsOpenPagesAsLinks from './rules/rows-open-pages-as-links.mjs'
import sectionDensity from './rules/section-density.mjs'
import styledElements from './rules/styled-elements.mjs'
import templateBlockSize from './rules/template-block-size.mjs'
import viewContentTitle from './rules/view-content-title.mjs'

/**
 * The rules apps on the kit are held to that no published plugin knows about, registered under the
 * `rainbow` prefix.
 */
export default {
    meta: {name: 'rainbow'},
    rules: {
        'button-row': buttonRow,
        'confirm-through-composable': confirmThroughComposable,
        'i18n-no-plural-messages': noPluralMessages,
        'i18n-same-keys': sameKeys,
        'i18n-unused-keys': unusedKeys,
        'icon-row-menu': iconRowMenu,
        'max-function-lines': maxFunctionLines,
        'no-dead-button-size': noDeadButtonSize,
        'no-module-state': noModuleState,
        'no-stacked-inline-text': noStackedInlineText,
        'page-title': pageTitle,
        'repeated-class-pattern': repeatedClassPattern,
        'rows-open-pages-as-links': rowsOpenPagesAsLinks,
        'section-density': sectionDensity,
        'styled-elements': styledElements,
        'template-block-size': templateBlockSize,
        'view-content-title': viewContentTitle,
    },
}
