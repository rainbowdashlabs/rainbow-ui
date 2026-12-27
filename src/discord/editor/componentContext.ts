/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {computed, inject, provide, toValue, type ComputedRef, type InjectionKey, type MaybeRefOrGetter} from 'vue'
import type {ComponentKind} from '../validate'

/** What a components editor hands down to every block it holds. */
export interface ComponentEditorContext {
    /** The kinds the app accepts. */
    allowed: ComputedRef<readonly ComponentKind[]>
    /** How many components the message still has room for. */
    room: ComputedRef<number>
}

const CONTEXT: InjectionKey<ComponentEditorContext> = Symbol('rui-components-editor')

/** Sets what the blocks of a components editor share. */
export function provideComponentEditor(
    allowed: MaybeRefOrGetter<readonly ComponentKind[]>,
    room: MaybeRefOrGetter<number>,
): ComponentEditorContext {
    const context: ComponentEditorContext = {
        allowed: computed(() => toValue(allowed)),
        room: computed(() => toValue(room)),
    }
    provide(CONTEXT, context)
    return context
}

/** What the surrounding components editor shares. */
export function useComponentEditor(): ComponentEditorContext {
    const context = inject(CONTEXT, null)
    if (!context) throw new Error('A component block needs a ComponentsEditor around it')
    return context
}
