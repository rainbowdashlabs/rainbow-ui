#!/usr/bin/env node
/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {relative} from 'node:path'
import {writeApiTypes} from './api-types.mjs'
import {loadConfig} from './config.mjs'

const config = await loadConfig()
if (!config.apiTypes) {
    console.error('rainbow-lint.config.mjs has no apiTypes entry.')
    process.exit(2)
}
try {
    const target = await writeApiTypes(config.root, config.apiTypes)
    console.log(`Wrote ${relative(process.cwd(), target)}`)
} catch (error) {
    console.error(error instanceof Error ? error.message : error)
    process.exit(2)
}
