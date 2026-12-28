/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it, vi} from 'vitest'
import {appSetting} from './appSetting'
import {processCache} from './processCache'

describe('appSetting', () => {
    it('holds its initial value until the app sets one', () => {
        const setting = appSetting('plain')
        expect(setting.get()).toBe('plain')
        setting.set('own')
        expect(setting.get()).toBe('own')
    })
})

describe('processCache', () => {
    it('makes each value once, and again after it was forgotten', () => {
        const make = vi.fn((key: string) => ({key}))
        const cache = processCache(make)
        expect(cache.get('de')).toBe(cache.get('de'))
        expect(make).toHaveBeenCalledTimes(1)
        cache.forget('de')
        cache.get('de')
        expect(make).toHaveBeenCalledTimes(2)
    })
})
