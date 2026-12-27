/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import type {RouteLocationRaw} from 'vue-router'

/** One page in a {@link NavSidebar}. */
export interface NavLink {
    kind: 'link'
    /** Stable identity within the sidebar. */
    key: string
    label: string
    to: RouteLocationRaw
    /** The address the link counts as active under; the link's own when it is a string. */
    path?: string
    icon?: string[]
    /** A count shown beside the label, such as open requests. Nothing for zero. */
    badge?: number
}

/** A group of pages in a {@link NavSidebar}, opened while one of its pages is shown. */
export interface NavGroup {
    kind: 'group'
    key: string
    label: string
    icon?: string[]
    links: NavLink[]
}

export type NavEntry = NavLink | NavGroup

/** The address a link counts as active under, or null where none can be told from it. */
export function pathOf(link: NavLink): string | null {
    if (link.path) return link.path
    return typeof link.to === 'string' ? link.to : null
}

/**
 * Whether a link leads to the page at `current` or to one below it. The root address only counts
 * for itself, or every page would light it.
 */
export function isActiveLink(link: NavLink, current: string): boolean {
    const path = pathOf(link)
    if (path === null) return false
    if (path === '/') return current === '/'
    return current === path || current.startsWith(path.endsWith('/') ? path : path + '/')
}

/** The entry holding the page at `current`, the most specific link winning. */
export function activeLinkKey(entries: readonly NavEntry[], current: string): string | null {
    const links = entries.flatMap(entry => entry.kind === 'group' ? entry.links : [entry])
    const matching = links.filter(link => isActiveLink(link, current))
    matching.sort((a, b) => (pathOf(b)?.length ?? 0) - (pathOf(a)?.length ?? 0))
    return matching[0]?.key ?? null
}
