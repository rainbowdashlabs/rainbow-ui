/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {readFileSync} from 'node:fs'
import {beforeAll, describe, expect, it} from 'vitest'
import {policyElement, themeScript, themeStyle} from '../src/theme/document'
import {backgroundVariables, feelVariables, modeVariables} from '../src/theme/palette'
import {
    DEFAULT_POLICY,
    defaultTheme,
    effectiveFeel,
    effectiveTheme,
    offeredFeels,
    offeredThemes,
    parseCustomColors,
    resolvePolicy,
    themeColors,
} from '../src/theme/policy'
import {DEFAULT_THEME, Feel, registerThemes, themeDefinition, THEMES, type ThemeDefinition} from '../src/theme/themes'
import {appThemes} from '../src/nuxt/runtime/appThemes'

/** @vitest-environment node */
describe('theme policy', () => {
    it('resolves to the default policy without layers', () => {
        expect(resolvePolicy()).toEqual(DEFAULT_POLICY)
    })

    it('lets a narrower layer replace the default theme, feel and colours', () => {
        const policy = resolvePolicy({defaultTheme: 'midnight'}, {defaultTheme: 'forest', defaultFeel: Feel.CORNERS, customThemeColors: '{}'})
        expect(policy.defaultTheme).toBe('forest')
        expect(policy.defaultFeel).toBe(Feel.CORNERS)
        expect(policy.customThemeColors).toBe('{}')
    })

    it('keeps a lock and a forbidden user theme from a broader layer', () => {
        const policy = resolvePolicy(
            {lockFeel: true, defaultFeel: Feel.CORNERS, allowUserTheme: false},
            {lockFeel: false, defaultFeel: Feel.ROUNDED, allowUserTheme: true},
        )
        expect(policy.lockFeel).toBe(true)
        expect(policy.defaultFeel).toBe(Feel.CORNERS)
        expect(policy.allowUserTheme).toBe(false)
    })

    it('intersects enabled themes, unless nothing would be left', () => {
        expect(resolvePolicy({enabledThemes: ['ember', 'forest']}, {enabledThemes: ['forest', 'ocean']}).enabledThemes)
            .toEqual(['forest'])
        expect(resolvePolicy({enabledThemes: ['ember']}, {enabledThemes: ['ocean']}).enabledThemes).toEqual(['ember'])
    })

    it('ignores values of the wrong kind', () => {
        const policy = resolvePolicy({defaultTheme: 'nope', defaultFeel: 'SPIKY' as never, enabledThemes: ['nope']})
        expect(policy).toEqual(DEFAULT_POLICY)
    })

    it('offers the enabled themes, all of them, or only the default when the choice is forbidden', () => {
        expect(offeredThemes(DEFAULT_POLICY)).toEqual(Object.keys(THEMES))
        expect(offeredThemes(resolvePolicy({enabledThemes: ['forest', 'ocean']}))).toEqual(['forest', 'ocean'])
        expect(offeredThemes(resolvePolicy({defaultTheme: 'ocean', allowUserTheme: false}))).toEqual(['ocean'])
    })

    it('falls back to the first enabled theme when the default is not enabled', () => {
        expect(defaultTheme(resolvePolicy({defaultTheme: 'ember', enabledThemes: ['forest']}))).toBe('forest')
    })

    it('shows a chosen theme only where it is offered', () => {
        const policy = resolvePolicy({enabledThemes: ['forest', 'ocean'], defaultTheme: 'ocean'})
        expect(effectiveTheme(policy, 'forest')).toBe('forest')
        expect(effectiveTheme(policy, 'midnight')).toBe('ocean')
        expect(effectiveTheme(policy, null)).toBe('ocean')
    })

    it('shows the locked feel and keeps feels the theme supports', () => {
        expect(effectiveFeel(resolvePolicy({lockFeel: true, defaultFeel: Feel.CORNERS}), 'ember', Feel.ROUNDED)).toBe(Feel.CORNERS)
        expect(effectiveFeel(DEFAULT_POLICY, 'ember', Feel.CORNERS)).toBe(Feel.CORNERS)
        expect(offeredFeels(resolvePolicy({lockFeel: true}), 'ember')).toEqual([])
    })
})

/** @vitest-environment node */
describe('custom colours', () => {
    it('keep only known tokens holding hex colours, expanded', () => {
        const custom = parseCustomColors(JSON.stringify({
            bgLight: '#abc',
            bgDark: 'red;}body{display:none',
            light: {primary: '#112233', nope: '#000000'},
        }))
        expect(custom).toEqual({bgLight: '#aabbcc', light: {primary: '#112233'}, dark: {}})
    })

    it('read nothing from what is not a JSON object', () => {
        expect(parseCustomColors('not json')).toBeNull()
        expect(parseCustomColors('[1]')).toBeNull()
        expect(parseCustomColors(null)).toBeNull()
    })

    it('lie over the theme', () => {
        const colors = themeColors('ember', {light: {primary: '#000000'}, bgDark: '#111111'})
        expect(colors.light.primary).toBe('#000000')
        expect(colors.light.secondary).toBe(DEFAULT_THEME.colors.light.secondary)
        expect(colors.bgDark).toBe('#111111')
    })
})

/** @vitest-environment node */
describe('first paint', () => {
    it('styles the default on the root and every other offered theme by attribute', () => {
        const style = themeStyle(resolvePolicy({defaultTheme: 'forest', enabledThemes: ['forest', 'ocean']}))
        expect(style).toContain(`:root{--color-bg-light:${THEMES.forest!.colors.bgLight}`)
        expect(style).toContain('html[data-theme="ocean"]{')
        expect(style).not.toContain('html[data-theme="forest"]')
        expect(style).toContain('html[data-feel="CORNERS"]{--radius-theme:0.125rem}')
    })

    it('sets only offered themes and feels from storage', () => {
        const script = themeScript(resolvePolicy({enabledThemes: ['forest'], lockFeel: true}))
        expect(script).toContain('["forest"].indexOf(t)')
        expect(script).toContain('[].indexOf(f)')
    })

    it('escapes the policy so it cannot close its script element', () => {
        const element = policyElement(resolvePolicy({customThemeColors: '</script><script>alert(1)'}))
        expect(element.match(/<\/script>/g)).toHaveLength(1)
    })
})

/** @vitest-environment node */
describe('stylesheet', () => {
    const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')

    it('starts with the stock theme the engine paints', () => {
        const colors = DEFAULT_THEME.colors
        const expected = {
            ...backgroundVariables(colors),
            ...modeVariables(colors.light, colors.bgLight),
            ...feelVariables(Feel.ROUNDED),
        }
        for (const [name, value] of Object.entries(expected)) {
            expect(css.toLowerCase(), name).toContain(`${name}: ${value.toLowerCase()};`)
        }
    })
})

describe('app themes', () => {
    const own: ThemeDefinition = {
        label: 'App',
        colors: {...DEFAULT_THEME.colors, light: {...DEFAULT_THEME.colors.light, primary: '#123456'}},
        supportedFeels: [Feel.CORNERS],
    }
    beforeAll(() => registerThemes({app_own: own}))

    it('are offered next to the stock themes and can be the default', () => {
        expect(offeredThemes(DEFAULT_POLICY)).toEqual([...Object.keys(THEMES), 'app_own'])
        expect(defaultTheme(resolvePolicy({defaultTheme: 'app_own'}))).toBe('app_own')
        expect(effectiveTheme(resolvePolicy({enabledThemes: ['app_own']}), 'app_own')).toBe('app_own')
    })

    it('bring their own colours and feels', () => {
        expect(themeColors('app_own', null).light.primary).toBe('#123456')
        expect(offeredFeels(DEFAULT_POLICY, 'app_own')).toEqual([Feel.CORNERS])
        expect(themeDefinition('app_own')?.label).toBe('App')
    })

    it('are read from the runtime config, which may lack them', () => {
        expect(appThemes({themes: {app_own: own}})).toEqual({app_own: own})
        expect(appThemes(undefined)).toEqual({})
        expect(themeDefinition('toString')).toBeUndefined()
    })
})
