/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {readdirSync, readFileSync, statSync} from 'node:fs'
import {join} from 'node:path'
import {describe, expect, it} from 'vitest'
import en from '../src/i18n/en'

function sources(dir: string): string[] {
    return readdirSync(dir).flatMap(name => {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) return sources(path)
        return /\.(vue|ts)$/.test(name) && !name.includes('.test.') ? [path] : []
    })
}

function has(messages: unknown, key: string): boolean {
    const value = key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages)
    return typeof value === 'string'
}

/** @vitest-environment node */
describe('kit messages', () => {
    it('hold every key the kit translates', () => {
        const src = new URL('../src', import.meta.url).pathname
        const used = sources(src).flatMap(file =>
            [...readFileSync(file, 'utf8').matchAll(/\bte?\('(rui\.[a-zA-Z.]+)'/g)].map(match => match[1]!))

        expect(used.length).toBeGreaterThan(0)
        expect([...new Set(used)].filter(key => !has(en, key))).toEqual([])
    })
})
