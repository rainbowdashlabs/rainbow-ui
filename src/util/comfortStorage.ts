/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/**
 * Where the kit keeps what only makes the next visit more comfortable, such as the columns a reader
 * chose or a shrunk sidebar, each value under its own key.
 */
export interface ComfortStorage {
    read(key: string): string | null
    write(key: string, value: string): void
}

/** The browser's local storage, where comfort values are kept by default. */
export const localComfortStorage: ComfortStorage = {
    read: key => globalThis.localStorage?.getItem(key) ?? null,
    write: (key, value) => globalThis.localStorage?.setItem(key, value),
}

let storage: ComfortStorage | null = localComfortStorage

/**
 * Sets where the kit keeps comfort values. The browser's local storage by default; null keeps
 * nothing, for an app whose readers declined comfort storage.
 */
export function setComfortStorage(next: ComfortStorage | null) {
    storage = next
}

/** The value kept under `key`, or null where nothing is kept or the storage cannot be read. */
export function readComfort(key: string): string | null {
    try {
        return storage?.read(key) ?? null
    } catch {
        return null
    }
}

/** Keeps `value` under `key`, where comfort values are kept at all. */
export function writeComfort(key: string, value: string) {
    try {
        storage?.write(key, value)
    } catch {
        return
    }
}
