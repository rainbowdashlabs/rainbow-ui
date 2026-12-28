/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {computed, inject, provide, toValue, type ComputedRef, type InjectionKey, type MaybeRefOrGetter} from 'vue'

const DISABLED: InjectionKey<ComputedRef<boolean>> = Symbol('rui-editor-disabled')

/** Sets whether the blocks of an editor are locked, for an app that is busy saving. */
export function provideEditorDisabled(disabled: MaybeRefOrGetter<boolean | undefined>): ComputedRef<boolean> {
    const locked = computed(() => toValue(disabled) === true)
    provide(DISABLED, locked)
    return locked
}

/** Whether the surrounding editor is locked; never locked outside one. */
export function useEditorDisabled(): ComputedRef<boolean> {
    return inject(DISABLED, computed(() => false))
}
