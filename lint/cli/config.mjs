/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const CONFIG_FILE = 'rainbow-lint.config.mjs'

/**
 * The project's lint configuration from `rainbow-lint.config.mjs` in the working directory, the
 * frontend that ESLint also runs in.
 *
 * <p>It exports `root`, the repository root relative to the frontend (`.` by default); `sources`,
 * the `{path, extensions}` targets the comment and the em dash linter read (`extensions` null for a
 * single file); `text`, further targets only the em dash linter reads; `browserStorage`, a
 * `{catalogue, sources}` pair when the project keeps a catalogue; `duplication`, the jscpd config
 * file when the project measures duplication; `icons`, a `{plugins, sources}` pair listing the modules
 * that register the project's own icons and the targets to scan; and `standalone`, true to run
 * every linter again with only the working directory present. Paths of targets, the catalogue and
 * the plugin modules are relative to the root. `headers`, true to require a license header in every
 * file of `sources`. `apiTypes`, a `{spec, target, banner}` triple when the frontend generates its API
 * types: the committed OpenAPI description, the TypeScript file generated from it, and an optional
 * banner, such as the license header, put before the generated file's doc comment.
 *
 * @returns the configuration, with `root` absolute
 */
export async function loadConfig() {
    const file = resolve(CONFIG_FILE)
    if (!existsSync(file)) {
        console.error(`No ${CONFIG_FILE} in ${process.cwd()}.`)
        process.exit(2)
    }
    const config = (await import(pathToFileURL(file).href)).default
    return {...config, root: resolve(config.root ?? '.'), sources: config.sources ?? [], text: config.text ?? []}
}
