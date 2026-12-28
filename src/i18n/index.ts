/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import de from './de'
import en from './en'

/**
 * The kit's messages by locale, for apps that set up vue-i18n without the Nuxt module.
 */
export const messages = {de, en}

export type RainbowUiMessages = typeof en
