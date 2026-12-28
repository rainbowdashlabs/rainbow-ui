/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/** @vitest-environment node */
import {readFileSync} from 'node:fs'
import {describe, expect, it} from 'vitest'
import {contrastRatio, parseHexColor, type Rgb} from '../src/theme/contrast'
import {THEMES} from '../src/theme/themes'

const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')

function block(selector: string): string {
    const start = css.indexOf(`${selector} {`)
    return css.slice(start, css.indexOf('}', start))
}

function value(source: string, name: string): string {
    const match = new RegExp(`${name}:\\s*([^;]+);`).exec(source)
    if (!match) throw new Error(`${name} is missing`)
    return match[1]!.trim()
}

function hex(color: string): Rgb {
    const rgb = parseHexColor(color)
    if (!rgb) throw new Error(`${color} is no hex colour`)
    return rgb
}

function mix(a: Rgb, share: number, b: Rgb): Rgb {
    return a.map((channel, index) => channel * share + b[index]! * (1 - share)) as Rgb
}

/** Reads `color-mix(in srgb, <first> NN%, var(--bg))` against the given text and page colours. */
function resolve(expression: string, text: Rgb, page: Rgb): Rgb {
    const match = /color-mix\(in srgb, (var\(--text\)|#[0-9a-fA-F]{6}) (\d+)%, var\(--bg\)\)/.exec(expression)
    if (!match) throw new Error(`${expression} is not a mix with the page colour`)
    const first = match[1] === 'var(--text)' ? text : hex(match[1]!)
    return mix(first, Number(match[2]) / 100, page)
}

const modes = [
    {name: 'light', rules: block(':root'), page: (key: string) => THEMES[key]!.colors.bgLight},
    {name: 'dark', rules: block(':root.dark'), page: (key: string) => THEMES[key]!.colors.bgDark},
]

describe.each(modes)('fields in $name mode', ({rules, page}) => {
    const text = hex(value(rules, '--text'))

    it.each(Object.keys(THEMES))('stand out from the page in %s', key => {
        const background = hex(page(key))
        const border = resolve(value(rules, '--field-border'), text, background)
        const field = resolve(value(rules, '--field-bg'), text, background)

        expect(contrastRatio(border, background)).toBeGreaterThanOrEqual(3)
        expect(contrastRatio(border, field)).toBeGreaterThanOrEqual(3)
    })
})
