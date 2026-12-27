/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {config} from '@vue/test-utils'
import {createI18n} from 'vue-i18n'
import {registerKitIcons} from '../src/icons'
import {messages} from '../src/i18n'

registerKitIcons()

/** Every mounted component gets the kit's English texts, as an app with the module would. */
config.global.plugins = [createI18n({legacy: false, locale: 'en', messages, missingWarn: false, fallbackWarn: false})]
