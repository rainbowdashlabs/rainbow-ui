/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {resolve} from 'node:path'
import {catalogueKeys, definedProperties, LOCALE_ENTRY, localeFiles} from './catalogue.mjs'
import {collectUsage, isReferenced} from './usage.mjs'

/**
 * Flags every message nothing refers to, at the property that defines it.
 *
 * <p>Runs on the locale file, parsed by the locale parser. What counts as a reference is what
 * `collectUsage` finds in the sources. `enableFix` lets `--fix` delete what it flags, for a
 * deliberate clean-up; it is off by default, so an ordinary fix run never removes a message.
 *
 * @type {import('eslint').Rule.RuleModule}
 */
export default {
    meta: {
        type: 'suggestion',
        docs: {description: 'disallow messages nothing refers to'},
        fixable: 'code',
        schema: [{
            type: 'object',
            properties: {
                sources: {type: 'string'},
                catalogues: {type: 'array', items: LOCALE_ENTRY},
                enableFix: {type: 'boolean'},
            },
            required: ['sources', 'catalogues'],
            additionalProperties: false,
        }],
        messages: {
            unused: "i18n key '{{key}}' is never referenced.",
        },
    },
    create(context) {
        const options = context.options[0]
        const files = localeFiles(context, options)
        const current = resolve(context.filename)
        const linted = files.catalogues.find(entry => entry.file === current)
        if (!linted) return {}
        const language = files.catalogues.filter(entry => entry.language === linted.language)

        return {
            'Program:exit'(program) {
                const sorted = [...catalogueKeys(language, current, program)].sort()
                const excluded = new Set(files.catalogues.map(entry => entry.file))
                const usage = collectUsage(resolve(context.cwd, options.sources), excluded)
                const definesPrefix = head => leadsIntoKeys(sorted, head)

                for (const [key, property] of definedProperties(program, linted.prefix)) {
                    if (isReferenced(usage, key, definesPrefix)) continue
                    const fix = options.enableFix ? fixer => fixer.removeRange(removalRange(context.sourceCode.text, property)) : null
                    context.report({node: property.key, messageId: 'unused', data: {key}, fix})
                }
            },
        }
    },
}

/**
 * The text a property takes up, with its comma, and with its whole line where it stands alone on
 * it, so that removing it leaves no gap behind.
 *
 * @param text the file's source
 * @param property the JSON AST property
 * @returns the range to remove
 */
function removalRange(text, property) {
    let [start, end] = property.range
    if (text[end] === ',') end++
    const lineStart = text.lastIndexOf('\n', start - 1) + 1
    const lineEnd = text.indexOf('\n', end)
    const alone = text.slice(lineStart, start).trim() === '' && text.slice(end, lineEnd === -1 ? text.length : lineEnd).trim() === ''
    return alone ? [lineStart, lineEnd === -1 ? text.length : lineEnd + 1] : [start, end]
}

/**
 * Whether at least one defined key starts with the given text. The static head of a template
 * literal only counts as a prefix when it leads into the key space, which keeps unrelated literals
 * such as addresses and file names from reaching anything.
 *
 * @param sorted the defined keys, sorted
 * @param text the head
 * @returns true when a key starts with it
 */
function leadsIntoKeys(sorted, text) {
    let low = 0
    let high = sorted.length
    while (low < high) {
        const middle = (low + high) >> 1
        if (sorted[middle] < text) low = middle + 1
        else high = middle
    }
    return low < sorted.length && sorted[low].startsWith(text)
}
