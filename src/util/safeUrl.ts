/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
const WEB = /^https?:\/\/\S+$/i
const WEB_OR_MAIL = /^(https?:\/\/|mailto:)\S+$/i

/**
 * An address that is safe to link to from text someone else wrote: http or https, and with
 * `mail` also mailto. Anything else, such as a `javascript:` address, gives undefined, so the
 * caller shows plain text instead of a link.
 */
export function safeExternalUrl(url: unknown, mail = false): string | undefined {
    if (typeof url !== 'string') return undefined
    const trimmed = url.trim()
    return (mail ? WEB_OR_MAIL : WEB).test(trimmed) ? trimmed : undefined
}
