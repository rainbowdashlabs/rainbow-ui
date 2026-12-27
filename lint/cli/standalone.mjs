/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {spawnSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {basename, join} from 'node:path'
import {createReporter} from './lint-utils.mjs'

const MAIN = new URL('./main.mjs', import.meta.url).pathname

/**
 * A copy of a directory with nothing beside it: a new folder of the same name in a temporary folder
 * of its own, whose entries link to the real ones.
 *
 * @param cwd the directory to copy
 * @returns the temporary folder and the copy inside it
 */
function createSandbox(cwd) {
    const root = mkdtempSync(join(tmpdir(), 'rainbow-lint-standalone-'))
    const copy = join(root, basename(cwd))
    mkdirSync(copy)
    for (const entry of readdirSync(cwd)) symlinkSync(join(cwd, entry), join(copy, entry))
    return {root, copy}
}

/**
 * Runs one linter of the project in a directory.
 *
 * @param name the linter
 * @param cwd where it runs
 * @returns whether it passed, and what it printed
 */
function runLinter(name, cwd) {
    const result = spawnSync(process.execPath, [MAIN, name], {cwd, encoding: 'utf-8'})
    return {passed: result.status === 0, output: `${result.stdout ?? ''}${result.stderr ?? ''}`.trim()}
}

/**
 * Finds the linters that only pass with the rest of the repository on disk.
 *
 * <p>A frontend's Docker image is often built from its own directory alone, and runs the linters
 * there. A linter that reads something above it, such as a catalogue at the repository root, passes
 * every local run and fails only in the image. So each linter runs again in a copy of the working
 * directory with nothing beside it; one that fails there but passes in place reads outside its
 * directory. One that fails in both only has findings of its own, which its own run shows.
 *
 * @param cwd the directory the linters run in
 * @param names the linters to check
 * @returns whether every linter passes on its own
 */
export function checkStandalone(cwd, names) {
    const reporter = createReporter(cwd)
    const sandbox = createSandbox(cwd)
    try {
        for (const name of names) {
            const alone = runLinter(name, sandbox.copy)
            if (alone.passed || !runLinter(name, cwd).passed) continue
            reporter.error(name, 0, `fails when only ${basename(cwd)}/ is present:\n${alone.output}`, 'Reads outside the directory')
        }
    } finally {
        rmSync(sandbox.root, {recursive: true, force: true})
    }
    return reporter.finish('Every linter passes with only its own directory present.')
}
