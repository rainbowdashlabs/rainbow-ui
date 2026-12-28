#!/usr/bin/env node
/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {dirname, join} from 'node:path'
import {checkApiTypes} from './api-types.mjs'
import {checkBrowserStorage} from './browser-storage.mjs'
import {loadConfig} from './config.mjs'
import {checkComments} from './comments.mjs'
import {checkEmDash} from './em-dash.mjs'
import {checkHeaders} from './headers.mjs'
import {checkIcons} from './icons.mjs'
import {checkStandalone} from './standalone.mjs'

const require = createRequire(import.meta.url)
/**
 * Runs a package's command line tool in the working directory and returns its exit code.
 *
 * @param pkg the package that brings the tool
 * @param bin the path of its entry point inside the package
 * @param args the arguments
 * @returns the exit code, 1 when it could not be started
 */
function runTool(pkg, bin, args) {
    const entry = join(dirname(require.resolve(`${pkg}/package.json`)), bin)
    return spawnSync(process.execPath, [entry, ...args], {stdio: 'inherit'}).status ?? 1
}

/**
 * The linters of a project, each with its name and how it runs. A linter the configuration does not
 * switch on is left out. The standalone run skips a linter that reads outside the frontend by design,
 * such as the API types check reading the backend's description.
 *
 * @param config the loaded configuration
 * @returns the linters, in the order they run
 */
function lintersOf(config) {
    const linters = [
        {name: 'eslint', run: extra => runTool('eslint', 'bin/eslint.js', ['--max-warnings=0', ...extra]) === 0},
        config.duplication && {name: 'duplication', run: extra => runTool('jscpd', 'run-jscpd.js', ['--config', config.duplication, ...extra]) === 0},
        config.browserStorage && {name: 'browser-storage', run: () => checkBrowserStorage(config.root, config.browserStorage)},
        {name: 'em-dash', run: () => checkEmDash(config.root, [...config.sources, ...config.text])},
        {name: 'comments', run: () => checkComments(config.root, config.sources)},
        config.icons && {name: 'icons', run: () => checkIcons(config.root, config.icons)},
        config.headers && {name: 'headers', run: () => checkHeaders(config.root, config.sources)},
        config.apiTypes && {name: 'api-types', readsOutside: true, run: () => checkApiTypes(config.root, config.apiTypes)},
    ].filter(Boolean)
    if (!config.standalone) return linters
    const names = linters.filter(linter => !linter.readsOutside).map(linter => linter.name)
    return [...linters, {name: 'standalone', run: () => checkStandalone(process.cwd(), names)}]
}

/**
 * Runs one linter; one that crashes counts as failed, so the linters after it still run.
 *
 * @param linter the linter
 * @param extra arguments for ESLint or jscpd
 * @returns whether it passed
 */
async function passes(linter, extra) {
    try {
        return await linter.run(extra)
    } catch (error) {
        console.error(`${linter.name} could not run: ${error instanceof Error ? error.message : error}`)
        return false
    }
}

/**
 * Runs the project's linters.
 *
 * <p>`rainbow-lint` runs all of them and fails when any of them fails, after every one has run,
 * so one run shows the whole picture. `--audit` runs all of them and never fails.
 * `rainbow-lint <name> [args]` runs one, handing the arguments on to ESLint or jscpd.
 *
 * @param args the command line arguments
 */
async function main(args) {
    const linters = lintersOf(await loadConfig())
    if (args.length > 0 && args[0] !== '--audit') {
        const [name, ...rest] = args
        const linter = linters.find(candidate => candidate.name === name)
        if (!linter) {
            console.error(`No linter named '${name}'. Known: ${linters.map(candidate => candidate.name).join(', ')}`)
            process.exit(2)
        }
        process.exit(await passes(linter, rest) ? 0 : 1)
    }
    const failed = []
    for (const linter of linters) {
        if (!await passes(linter, [])) failed.push(linter.name)
    }
    if (failed.length === 0) return
    console.error(`\nLinters failed: ${failed.join(', ')}`)
    if (args[0] !== '--audit') process.exit(1)
}

await main(process.argv.slice(2))
