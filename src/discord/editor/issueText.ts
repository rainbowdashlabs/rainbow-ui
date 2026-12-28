/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {issueWithin, type DiscordIssue} from '../validate'
import {useEditorLabels} from './editorLabels'

/** The words for an issue an editor marks, and the issues at one place of the message. */
export function useIssues(issues: () => readonly DiscordIssue[]) {
    const labels = useEditorLabels()

    function textOf(issue: DiscordIssue): string {
        const texts = labels.value.issues
        const actual = issue.actual ?? 0
        const limit = issue.limit ?? 0
        switch (issue.kind) {
            case 'tooLong': return texts.tooLong(actual, limit)
            case 'tooMany': return texts.tooMany(actual, limit)
            case 'tooFew': return texts.tooFew(actual, limit)
            case 'notAllowed': return texts.notAllowed
            case 'required': return texts.required
            case 'invalid': return texts.invalid
        }
    }

    /** The issues standing exactly at `path`. */
    function at(...path: (string | number)[]): DiscordIssue[] {
        return issues().filter(issue => issue.path.length === path.length && issueWithin(issue, path))
    }

    /** Whether anything at `path` or below it is refused. */
    function within(...path: (string | number)[]): boolean {
        return issues().some(issue => issueWithin(issue, path))
    }

    /** The words for the issues exactly at `path`, one line, or undefined where there is none. */
    function message(...path: (string | number)[]): string | undefined {
        const found = at(...path)
        return found.length ? found.map(textOf).join(' ') : undefined
    }

    return {textOf, at, within, message}
}
