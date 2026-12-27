/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {library} from '@fortawesome/fontawesome-svg-core'
import {
    faAngleDown,
    faAngleUp,
    faAnglesLeft,
    faAnglesRight,
    faArrowDown,
    faArrowUp,
    faBars,
    faBug,
    faCheck,
    faChevronDown,
    faChevronLeft,
    faChevronRight,
    faCircleCheck,
    faCircleHalfStroke,
    faCircleInfo,
    faCopy,
    faDownload,
    faEllipsisVertical,
    faEquals,
    faFilter,
    faGripVertical,
    faLanguage,
    faMagnifyingGlass,
    faMinus,
    faMoon,
    faPen,
    faPlus,
    faRightFromBracket,
    faSort,
    faSortDown,
    faSortUp,
    faSpinner,
    faSquare,
    faSquareCheck,
    faSun,
    faTableColumns,
    faTag,
    faTrash,
    faTriangleExclamation,
    faUpload,
    faXmark,
} from '@fortawesome/free-solid-svg-icons'

/** The FontAwesome icons the kit's own components draw. Apps register their own beside them. */
export const KIT_ICONS = [
    faAngleDown,
    faAngleUp,
    faAnglesLeft,
    faAnglesRight,
    faArrowDown,
    faArrowUp,
    faBars,
    faBug,
    faCheck,
    faChevronDown,
    faChevronLeft,
    faChevronRight,
    faCircleCheck,
    faCircleHalfStroke,
    faCircleInfo,
    faCopy,
    faDownload,
    faEllipsisVertical,
    faEquals,
    faFilter,
    faGripVertical,
    faLanguage,
    faMagnifyingGlass,
    faMinus,
    faMoon,
    faPen,
    faPlus,
    faRightFromBracket,
    faSort,
    faSortDown,
    faSortUp,
    faSpinner,
    faSquare,
    faSquareCheck,
    faSun,
    faTableColumns,
    faTag,
    faTrash,
    faTriangleExclamation,
    faUpload,
    faXmark,
]

/** The prefix a stored icon name carries when Phosphor draws it, as in `ph:fire-truck`. */
export const PHOSPHOR_PREFIX = 'ph:'

/** The icon sets {@link AppIcon} draws from. */
export type IconSet = 'fas' | 'fab' | 'ph'

/** A stored icon name split into its set and its name; a bare name is FontAwesome solid. */
export function iconSetOf(stored: string): {set: IconSet; name: string} {
    return stored.startsWith(PHOSPHOR_PREFIX)
        ? {set: 'ph', name: stored.slice(PHOSPHOR_PREFIX.length)}
        : {set: 'fas', name: stored}
}

/** The component name Phosphor's Vue plugin registers an icon under, `fire-truck` as `PhFireTruck`. */
export function phosphorComponentOf(name: string): string {
    return `Ph${name.split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join('')}`
}

/** Adds the kit's icons to FontAwesome's library. The Nuxt module does it; other apps call it once. */
export function registerKitIcons() {
    library.add(...KIT_ICONS)
}
