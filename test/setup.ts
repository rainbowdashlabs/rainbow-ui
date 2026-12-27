/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {config} from '@vue/test-utils'
import {RuleTester} from 'eslint'
import {describe, it} from 'vitest'
import {createI18n} from 'vue-i18n'
import {registerKitIcons} from '../src/icons'
import {messages} from '../src/i18n'

registerKitIcons()

/** Every mounted component gets the kit's English texts, as an app with the module would. */
config.global.plugins = [createI18n({legacy: false, locale: 'en', messages, missingWarn: false, fallbackWarn: false})]

/** ESLint's rule tester runs its cases as vitest tests. */
RuleTester.describe = describe
RuleTester.it = it
RuleTester.itOnly = it.only
