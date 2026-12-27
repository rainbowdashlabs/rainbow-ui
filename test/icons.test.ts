/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {readdirSync, readFileSync, statSync} from 'node:fs'
import {join} from 'node:path'
import {describe, expect, it} from 'vitest'
import {KIT_ICONS} from '../src/icons'

function sources(dir: string): string[] {
    return readdirSync(dir).flatMap(name => {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) return sources(path)
        return /\.(vue|ts)$/.test(name) && !name.includes('.test.') ? [path] : []
    })
}

/** @vitest-environment node */
describe('kit icons', () => {
    it('cover every FontAwesome icon the kit draws', () => {
        const registered = new Set(KIT_ICONS.map(icon => `${icon.prefix}:${icon.iconName}`))
        const src = new URL('../src', import.meta.url).pathname
        const drawn = sources(src).flatMap(file =>
            [...readFileSync(file, 'utf8').matchAll(/\['(fas|fab)', '([a-z0-9-]+)'\]/g)].map(match => `${match[1]}:${match[2]}`))

        const unreadable = sources(src).flatMap(file =>
            [...readFileSync(file, 'utf8').matchAll(/\['fa[sb]', [^']/g)].map(() => file))

        expect(unreadable).toEqual([])
        expect(drawn.length).toBeGreaterThan(0)
        expect([...new Set(drawn)].filter(icon => !registered.has(icon))).toEqual([])
    })
})
