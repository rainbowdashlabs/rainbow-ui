/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import vue from '@vitejs/plugin-vue'
import {defineConfig} from 'vitest/config'

/**
 * Components of the kit are plain Vue, so tests run without Nuxt in happy-dom.
 */
export default defineConfig({
    plugins: [vue()],
    test: {
        environment: 'happy-dom',
        include: ['src/**/*.test.ts', 'test/**/*.test.ts', 'lint/test/**/*.test.ts'],
        setupFiles: ['test/setup.ts'],
    },
})
