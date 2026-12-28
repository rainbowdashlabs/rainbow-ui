/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {ButtonStyle, ComponentType, type AnyComponent, type ButtonComponent, type SectionComponent} from '../types'
import {ACCESSORY_KINDS, CHILD_KINDS, countComponents, type ComponentKind} from '../validate'

type ButtonKind = 'linkButton' | 'button'

/** A new button: a link button with an address to fill in, or one that sends an interaction. */
export function newButton(kind: ButtonKind): ButtonComponent {
    return kind === 'linkButton'
        ? {type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: '', url: 'https://'}
        : {type: ComponentType.BUTTON, style: ButtonStyle.PRIMARY, label: '', custom_id: ''}
}

/** A new accessory of a section: a thumbnail or a button. */
export function newAccessory(kind: ComponentKind): SectionComponent['accessory'] {
    return kind === 'thumbnail' ? {type: ComponentType.THUMBNAIL, media: {url: ''}} : newButton(kind === 'button' ? 'button' : 'linkButton')
}

function firstAllowed<T extends ComponentKind>(kinds: readonly T[], allowed: readonly ComponentKind[]): T | undefined {
    return kinds.find(kind => allowed.includes(kind))
}

/**
 * A new, empty component of a kind, as the editor adds it. A section starts with the first accessory
 * and a row with the first button the app allows.
 */
export function newComponent(kind: ComponentKind, allowed: readonly ComponentKind[]): AnyComponent {
    switch (kind) {
        case 'container': return {type: ComponentType.CONTAINER, components: [{type: ComponentType.TEXT_DISPLAY, content: ''}]}
        case 'textDisplay': return {type: ComponentType.TEXT_DISPLAY, content: ''}
        case 'section': return {
            type: ComponentType.SECTION,
            components: [{type: ComponentType.TEXT_DISPLAY, content: ''}],
            accessory: newAccessory(firstAllowed(ACCESSORY_KINDS, allowed) ?? 'thumbnail'),
        }
        case 'thumbnail': return {type: ComponentType.THUMBNAIL, media: {url: ''}}
        case 'mediaGallery': return {type: ComponentType.MEDIA_GALLERY, items: [{media: {url: ''}}]}
        case 'separator': return {type: ComponentType.SEPARATOR, divider: true, spacing: 1}
        case 'actionRow': return {type: ComponentType.ACTION_ROW, components: [newButton(firstAllowed<ButtonKind>(['linkButton', 'button'], allowed) ?? 'linkButton')]}
        case 'linkButton': return newButton('linkButton')
        case 'button': return newButton('button')
        case 'file': return {type: ComponentType.FILE, file: {url: 'attachment://'}}
    }
}

/** How many components a new component of a kind takes up, its first children included. */
export function sizeOf(kind: ComponentKind, allowed: readonly ComponentKind[]): number {
    return countComponents([newComponent(kind, allowed)])
}

/** Whether a new component of a kind could be valid: a kind that needs children of an allowed kind. */
function fillable(kind: ComponentKind, allowed: readonly ComponentKind[]): boolean {
    if (kind === 'section') return allowed.includes('textDisplay') && !!firstAllowed(ACCESSORY_KINDS, allowed)
    if (kind === 'container') return !!firstAllowed(CHILD_KINDS.container ?? [], allowed) && allowed.includes('textDisplay')
    if (kind === 'actionRow') return !!firstAllowed(['linkButton', 'button'], allowed)
    return true
}

/** The kinds that may go into a place, as Discord nests them and as far as the app allows them. */
export function offeredChildren(parent: ComponentKind | 'message', allowed: readonly ComponentKind[]): ComponentKind[] {
    return (CHILD_KINDS[parent] ?? []).filter(kind => allowed.includes(kind) && fillable(kind, allowed))
}

/** The kinds a section's accessory may be, as far as the app allows them. */
export function offeredAccessories(allowed: readonly ComponentKind[]): ComponentKind[] {
    return ACCESSORY_KINDS.filter(kind => allowed.includes(kind))
}
