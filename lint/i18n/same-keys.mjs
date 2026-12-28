/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {resolve} from 'node:path'
import {catalogueKeys, definedProperties, LOCALE_ENTRY, localeFiles} from './catalogue.mjs'

/**
 * Flags every message the other languages lack, at the property that defines it.
 *
 * <p>`no-missing-keys` accepts a key as soon as one language holds it, so a text added in one
 * language only would show the bare key to readers of the others. Runs on each locale file, parsed
 * by the locale parser; a key one language lacks is flagged in the files of the languages that
 * hold it, which covers both directions.
 *
 * @type {import('eslint').Rule.RuleModule}
 */
export default {
    meta: {
        type: 'problem',
        docs: {description: 'require every language to hold the same messages'},
        schema: [{
            type: 'object',
            properties: {catalogues: {type: 'array', items: LOCALE_ENTRY}},
            required: ['catalogues'],
            additionalProperties: false,
        }],
        messages: {
            missing: "i18n key '{{key}}' is missing in {{languages}}.",
        },
    },
    create(context) {
        const files = localeFiles(context, context.options[0])
        const current = resolve(context.filename)
        const linted = files.catalogues.find(entry => entry.file === current)
        if (!linted) return {}
        const others = [...new Set(files.catalogues.map(entry => entry.language))].filter(language => language !== linted.language)

        return {
            'Program:exit'(program) {
                const keysOf = new Map(others.map(language =>
                    [language, catalogueKeys(files.catalogues.filter(entry => entry.language === language), current, program)]))
                for (const [key, property] of definedProperties(program, linted.prefix)) {
                    const lacking = others.filter(language => !keysOf.get(language).has(key))
                    if (lacking.length) context.report({node: property.key, messageId: 'missing', data: {key, languages: lacking.join(', ')}})
                }
            },
        }
    },
}
