/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {anyClasses, isInsideComponentDir, projectSource, sourcePath, staticAttribute, walkElements} from './vue-template.mjs'

const ROUNDED_FULL = /\brounded-full\b/
const HORIZONTAL_PADDING = /\bpx-/

/**
 * The raw elements that have a styled component, the directories allowed to use them raw because
 * that is where the styled components are built, and what to use instead.
 */
const RESTRICTED = [
    {tags: ['button'], home: ['button', 'input'], messageId: 'button'},
    {tags: ['input'], home: ['input'], messageId: 'input'},
    {tags: ['select'], home: ['input'], messageId: 'select'},
    {tags: ['textarea'], home: ['input'], messageId: 'textarea'},
    {tags: ['h1', 'h2', 'h3'], home: ['typography'], messageId: 'heading'},
]

/**
 * Whether a raw element is one the rule leaves alone: a file input has no styled counterpart, and
 * an input with no attribute at all is not the shape written in practice.
 *
 * @param element the raw element
 * @param tag its lower-case name
 * @returns true when it is exempt
 */
function isExempt(element, tag) {
    if (tag !== 'input') return false
    if (element.startTag.attributes.length === 0) return true
    return staticAttribute(element, 'type')?.value?.value?.toLowerCase() === 'file'
}

/**
 * Raw form controls, headings and badge spans written where a styled component exists.
 *
 * <p>Buttons, inputs, selects, text areas and headings come from the kit, or from the project's own
 * `components/button`, `components/input` and `components/typography`, which are the only places
 * they are written raw. A `span` that is round with horizontal padding is a text badge and comes
 * from `components/badge`. `raw` lists further directories or files below the source directory
 * that build controls of their own, such as a picker that lays out its own list of options.
 */
export default {
    meta: {
        type: 'suggestion',
        docs: {description: 'Require the styled components instead of raw controls, headings and badges'},
        schema: [{
            type: 'object',
            properties: {src: {type: 'string'}, raw: {type: 'array', items: {type: 'string'}}},
            additionalProperties: false,
        }],
        messages: {
            button: 'Raw <button> usage. Use a styled button component (PrimaryButton, SecondaryButton, IconButton, etc.)',
            input: 'Raw <input> usage. Use TextInput, NumberInput, DateInput, etc.',
            select: 'Raw <select> usage. Use SelectInput.',
            textarea: 'Raw <textarea> usage. Use TextAreaInput.',
            heading: 'Raw <{{tag}}> usage. Consider using PageHeader, SectionHeader, or SubHeader.',
            badge: '<span> with rounded-full + padding - use a Badge component (PrimaryBadge, SuccessBadge, etc.) instead.',
        },
    },
    create(context) {
        const file = context.filename
        const source = projectSource(context)
        const path = sourcePath(file, source)
        const raw = (context.options[0]?.raw ?? []).map(entry => entry.replace(/\/$/, '')).some(entry => path === entry || path.startsWith(`${entry}/`))
        const restricted = raw ? [] : RESTRICTED.filter(entry => !entry.home.some(dir => isInsideComponentDir(file, source, dir)))
        const badgesAllowed = raw || isInsideComponentDir(file, source, 'badge')
        return {
            Program() {
                const template = context.sourceCode.ast.templateBody
                if (!template) return
                walkElements(template, element => {
                    const tag = element.rawName.toLowerCase()
                    const entry = restricted.find(candidate => candidate.tags.includes(tag))
                    if (entry && !isExempt(element, tag)) {
                        context.report({loc: element.startTag.loc, messageId: entry.messageId, data: {tag}})
                    }
                    if (!badgesAllowed && element.rawName === 'span') {
                        const classes = anyClasses(element, context.sourceCode)
                        if (ROUNDED_FULL.test(classes) && HORIZONTAL_PADDING.test(classes)) {
                            context.report({loc: element.startTag.loc, messageId: 'badge'})
                        }
                    }
                })
            },
        }
    },
}
