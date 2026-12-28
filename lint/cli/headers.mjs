/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {readFileSync} from 'node:fs'
import {licenseHeaderOf} from './license-header.mjs'
import {createReporter, targetFiles} from './lint-utils.mjs'

/**
 * Finds source files that open without a license header, a first comment holding an
 * `SPDX-License-Identifier`, for a project that marks the license of every file.
 *
 * @param root the absolute repository root
 * @param sources the `{path, extensions}` targets to scan
 * @returns whether every file carries one
 */
export function checkHeaders(root, sources) {
    const reporter = createReporter(root)
    const files = targetFiles(root, sources)
    for (const file of files) {
        if (!licenseHeaderOf(readFileSync(file, 'utf-8'))) {
            reporter.error(file, 1, 'No license header. Open the file with a comment holding its SPDX-License-Identifier.', 'Headers')
        }
    }
    return reporter.finish(`License header lint passed. ${files.length} files carry one.`)
}
