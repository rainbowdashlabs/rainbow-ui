/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {readComfort, writeComfort} from './comfortStorage'

/** Which columns of one table the reader chose to see, by column key. */
export type ColumnChoices = Record<string, boolean>

const STORAGE_KEY = 'rui_table_columns'

function isChoices(value: unknown): value is ColumnChoices {
    return !!value && typeof value === 'object' && !Array.isArray(value)
        && Object.values(value).every(shown => typeof shown === 'boolean')
}

function readAll(): Record<string, ColumnChoices> {
    try {
        const parsed: unknown = JSON.parse(readComfort(STORAGE_KEY) ?? '{}')
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
        return Object.fromEntries(Object.entries(parsed).filter(([, choices]) => isChoices(choices)))
    } catch {
        return {}
    }
}

/** The columns the reader chose for one table, or none. */
export function loadColumnChoices(table: string): ColumnChoices {
    return readAll()[table] ?? {}
}

/** Keeps the columns the reader chose for one table, next to those of every other table. */
export function saveColumnChoices(table: string, choices: ColumnChoices) {
    writeComfort(STORAGE_KEY, JSON.stringify({...readAll(), [table]: choices}))
}
