/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {NITRO_ESBUILD_EXCLUDE} from './module'

describe('NITRO_ESBUILD_EXCLUDE', () => {
    it('compiles the kit inside node_modules', () => {
        expect(NITRO_ESBUILD_EXCLUDE.test('/app/node_modules/@rainbowdashlabs/rainbow-ui/src/nuxt/runtime/server/theme.ts')).toBe(false)
    })

    it('leaves other packages to Node', () => {
        expect(NITRO_ESBUILD_EXCLUDE.test('/app/node_modules/vue/index.mjs')).toBe(true)
        expect(NITRO_ESBUILD_EXCLUDE.test('/app/node_modules/@rainbowdashlabs/other/index.ts')).toBe(true)
    })

    it('compiles files outside node_modules', () => {
        expect(NITRO_ESBUILD_EXCLUDE.test('/app/server/plugin.ts')).toBe(false)
    })
})
