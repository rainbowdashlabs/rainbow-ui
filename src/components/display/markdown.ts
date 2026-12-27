/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import DOMPurify, {type UponSanitizeAttributeHook} from 'isomorphic-dompurify'
import {Marked} from 'marked'

const parser = new Marked({async: false, gfm: true, breaks: true})

const ALLOWED_ATTR = ['href', 'src', 'alt', 'title', 'start', 'colspan', 'rowspan', 'align', 'class', 'type', 'checked', 'disabled']
const FORBID_TAGS = ['style', 'iframe', 'form', 'button', 'select', 'textarea', 'option', 'label', 'dialog']
const CODE_LANGUAGE = /^language-[\w+#-]{1,32}$/

/** Keeps a class only where it names the language of a code block, and an input only as a ticked-off task. */
const keepSafeAttributes: UponSanitizeAttributeHook = (node, data) => {
    if (data.attrName === 'class') data.keepAttr = node.nodeName === 'CODE' && CODE_LANGUAGE.test(data.attrValue)
    if (data.attrName === 'type') data.keepAttr = node.nodeName === 'INPUT' && data.attrValue === 'checkbox'
}

/** Opens links that leave the site in a new tab without an opener, and freezes task checkboxes. */
function finishElement(node: Element) {
    if (node.nodeName === 'A' && /^https?:\/\//i.test(node.getAttribute('href') ?? '')) {
        node.setAttribute('target', '_blank')
        node.setAttribute('rel', 'external noopener noreferrer')
    }
    if (node.nodeName === 'INPUT') {
        if (node.getAttribute('type') !== 'checkbox') node.remove()
        else node.setAttribute('disabled', '')
    }
}

/**
 * Markdown as sanitised HTML: GitHub flavour with line breaks kept. Nothing that runs a script,
 * loads a frame, styles the page, places itself with the app's classes or takes input survives,
 * so text from readers is safe to show. Links that leave the site open in a new tab.
 *
 * <p>The parser is a private instance, so extensions an app adds to `marked` leave this output
 * alone; the sanitiser's hooks are added for one call and removed again for the same reason.
 */
export function renderMarkdown(markdown: string): string {
    const html = parser.parse(markdown) as string
    DOMPurify.addHook('uponSanitizeAttribute', keepSafeAttributes)
    DOMPurify.addHook('afterSanitizeAttributes', finishElement)
    try {
        return DOMPurify.sanitize(html, {ALLOWED_ATTR, FORBID_TAGS})
    } finally {
        DOMPurify.removeHook('uponSanitizeAttribute', keepSafeAttributes)
        DOMPurify.removeHook('afterSanitizeAttributes', finishElement)
    }
}
