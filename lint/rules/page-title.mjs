/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {walkElements} from './vue-template.mjs'

/** Elements that give a page its title: `ViewContent` through its heading, a router view through the child page. */
const TITLE_ELEMENTS = new Set(['ViewContent', 'NuxtPage', 'RouterView', 'router-view'])

/** Composables that give a page its title. */
const TITLE_CALLS = new Set(['usePageHeading', 'useHead', 'useSeoMeta', 'usePageTitle'])

/**
 * Whether a script calls one of the title composables anywhere.
 *
 * @param program the script program
 * @param calls the composables that count
 * @returns true when it does
 */
function callsTitle(program, calls) {
    const pending = [...program.body]
    while (pending.length) {
        const node = pending.pop()
        if (!node || typeof node.type !== 'string') continue
        if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && calls.has(node.callee.name)) return true
        for (const [key, value] of Object.entries(node)) {
            if (key === 'parent') continue
            if (Array.isArray(value)) pending.push(...value)
            else if (value && typeof value === 'object') pending.push(value)
        }
    }
    return false
}

/**
 * A page that gives itself no title.
 *
 * <p>A browser tab, a bookmark and a shared link show the page's title. A page passes when its
 * template holds a `ViewContent`, whose heading the kit's Nuxt module makes the document title, or a
 * `NuxtPage` or `RouterView`, whose child pages carry the title; or when its script calls a
 * composable that sets the title: `usePageHeading`, `useHead`, `useSeoMeta`, or one the project
 * lists in `calls`.
 */
export default {
    meta: {
        type: 'suggestion',
        docs: {description: 'Require every page to set its title'},
        schema: [{
            type: 'object',
            properties: {calls: {type: 'array', items: {type: 'string'}}},
            additionalProperties: false,
        }],
        messages: {
            untitled: 'This page sets no title. Wrap it in <ViewContent :title="…">, or call usePageHeading, useHead or useSeoMeta.',
        },
    },
    create(context) {
        return {
            'Program:exit'(program) {
                const calls = new Set([...TITLE_CALLS, ...(context.options[0]?.calls ?? [])])
                if (callsTitle(program, calls)) return
                let titled = false
                const template = context.sourceCode.ast.templateBody
                if (template) {
                    walkElements(template, element => {
                        if (TITLE_ELEMENTS.has(element.rawName)) titled = true
                    })
                }
                if (!titled) context.report({loc: {line: 1, column: 0}, messageId: 'untitled'})
            },
        }
    },
}
