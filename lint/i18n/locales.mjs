/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mkdirSync, readdirSync, rmSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {createJiti} from 'jiti'

/**
 * The catalogue modules as `@intlify/eslint-plugin-vue-i18n` reads them, one JSON file per
 * language.
 *
 * <p>The plugin loads messages from JSON, YAML or CommonJS files only, and the catalogues of apps on
 * the kit are TypeScript modules. So each module is evaluated and written out as `<language>.json`
 * below `node_modules/.cache/rainbow-lint/locales` of the directory ESLint runs in, for the plugin's
 * `localeDir`. Files of a language no longer configured are removed, so a renamed catalogue leaves
 * no stale keys behind.
 *
 * @param catalogues the catalogue module of each language, relative to `cwd`
 * @param cwd the directory ESLint runs in
 * @returns the pattern of the snapshot files, for the plugin's `localeDir` setting
 */
export async function localeSnapshots(catalogues, cwd) {
    const snapshots = resolve(cwd, 'node_modules/.cache/rainbow-lint/locales')
    const jiti = createJiti(import.meta.url, {moduleCache: false})
    mkdirSync(snapshots, {recursive: true})
    const wanted = new Set(Object.keys(catalogues).map(language => `${language}.json`))
    for (const file of readdirSync(snapshots)) {
        if (!wanted.has(file)) rmSync(join(snapshots, file))
    }
    for (const [language, catalogue] of Object.entries(catalogues)) {
        const messages = await jiti.import(resolve(cwd, catalogue), {default: true})
        writeFileSync(join(snapshots, `${language}.json`), JSON.stringify(messages))
    }
    return join(snapshots, '*.json')
}
