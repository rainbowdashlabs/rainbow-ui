/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import DiscordSurface from './DiscordSurface.vue'

describe('DiscordSurface', () => {
    it('sets the look whatever the page, or follows the page', () => {
        const surface = (theme?: 'page' | 'light' | 'dark') => mount(DiscordSurface, {props: {theme}}).get('[data-testid="discord-surface"]').classes()
        expect(surface('dark')).toEqual(expect.arrayContaining(['dark', 'rui-discord-dark']))
        expect(surface('light')).toEqual(expect.arrayContaining(['rui-light-area', 'rui-discord-light']))
        expect(surface()).toContain('rui-discord-page')
    })
})
