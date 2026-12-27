/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {ref, watch, type Ref} from 'vue'

function copy<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T
}

/**
 * A working copy of an editor's model that the editor may change in place. Each change of the copy
 * goes out as a new value of the model, and a new model from outside replaces the copy, so a block
 * edited in the editor and the JSON edited beside it follow each other without either fighting.
 */
export function useDraft<T>(model: Ref<T>): Ref<T> {
    let last = JSON.stringify(model.value)
    const draft = ref(copy(model.value)) as Ref<T>
    watch(model, value => {
        const json = JSON.stringify(value)
        if (json === last) return
        last = json
        draft.value = copy(value)
    }, {deep: true})
    watch(draft, value => {
        const json = JSON.stringify(value)
        if (json === last) return
        last = json
        model.value = copy(value)
    }, {deep: true})
    return draft
}

/**
 * Keys for the rows of a list of plain objects, such as embeds or fields, that hold no id of their
 * own. An object keeps its key for as long as it lives, so a row moved in a {@link DragList} keeps
 * its state.
 */
export function useObjectKeys(): (item: object) => number {
    const keys = new WeakMap<object, number>()
    let next = 0
    return item => {
        let key = keys.get(item)
        if (key === undefined) {
            key = next++
            keys.set(item, key)
        }
        return key
    }
}

/** A list with one entry moved, as a {@link DragList} emits a move. */
export function moved<T>(list: T[], from: number, to: number): void {
    const [entry] = list.splice(from, 1)
    if (entry !== undefined) list.splice(to, 0, entry)
}
