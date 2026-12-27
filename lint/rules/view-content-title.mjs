/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {basename} from 'node:path'
import {directive, elementsOf, staticAttribute} from './vue-template.mjs'

/**
 * A view that hosts its own `ViewContent` titles the page through it and nowhere else.
 *
 * <p>The header of every page with header chrome is set by `usePageHeading()`, which
 * `ViewContent` fills from its `title` prop, and the layouts forward it to their header. So the
 * prop is required, and a view does not open with a `PageHeader` or `SectionHeader` of its own:
 * that would be a second title above the first. A section header further down, introducing a part
 * of the page, is fine; only the first thing with content is looked at.
 *
 * <p>Components rendered inside another view's `ViewContent`, and the views that host a sidebar
 * layout for the pages below them, are not what this is about, and neither carries a
 * `ViewContent` of its own.
 */

/** Components that carry no content of their own, walked past when looking for the first that does. */
export const WRAPPERS = new Set([
    'ViewContent',
    'Spinner',
    'Alert',
    'Modal',
    'ConfirmDeleteModal',
    'Teleport',
    'Transition',
    'TransitionGroup',
    'KeepAlive',
    'NuxtPage',
    'RouterView',
    'router-view',
    'template',
    'slot',
])

/** Plain elements that only arrange what is in them. */
const STRUCTURE = new Set(['div', 'section', 'main'])

/**
 * The first `ViewContent` of a template.
 *
 * @param template the root template element
 * @returns the element, or undefined
 */
export function firstViewContent(template) {
    return elementsOf(template).find(element => element.rawName === 'ViewContent')
}

/**
 * The first element with content of its own, when it is a page or section header.
 *
 * @param template the root template element
 * @returns the header element, or undefined
 */
function topOfPageTitle(template) {
    const first = elementsOf(template).find(element => !WRAPPERS.has(element.rawName) && !STRUCTURE.has(element.rawName))
    return first && (first.rawName === 'PageHeader' || first.rawName === 'SectionHeader') ? first : undefined
}

export default {
    meta: {
        type: 'problem',
        docs: {description: 'A view titles its page through the title prop of its ViewContent.'},
        schema: [{
            type: 'object',
            properties: {layoutRoots: {type: 'array', items: {type: 'string'}}},
            additionalProperties: false,
        }],
        messages: {
            missingTitle: 'ViewContent is missing the required `title` prop. Add `:title="..."` (e.g. from an i18n key).',
            ownTitle: 'View renders its own top-of-page title (PageHeader / SectionHeader). Remove it: the header is set through the ViewContent title prop.',
        },
    },
    create(context) {
        return {
            'Program:exit'(program) {
                if ((context.options[0]?.layoutRoots ?? []).includes(basename(context.filename))) return
                const template = program.templateBody
                const viewContent = firstViewContent(template)
                if (!viewContent) return
                if (!staticAttribute(viewContent, 'title') && !directive(viewContent, 'bind', 'title')) {
                    context.report({node: viewContent.startTag, messageId: 'missingTitle'})
                }
                const header = topOfPageTitle(template)
                if (header) context.report({node: header.startTag, messageId: 'ownTitle'})
            },
        }
    },
}
