/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {pythonFindings, scriptFindings} from '../cli/comment-scan.mjs'

/**
 * Telling comments from the same characters inside strings, in Python and in scripts.
 *
 * @vitest-environment node
 */
const lines = (found: {line: number}[]) => found.map(one => one.line)

describe('pythonFindings', () => {
    it('finds a comment at the end of a line and on a line of its own', () => {
        expect(lines(pythonFindings('x = 1  # why\n# wherefore\ny = 2\n'))).toEqual([1, 2])
    })

    it('leaves docstrings, strings, the shebang and TODO markers alone', () => {
        const text = '#!/usr/bin/env python\n"""Module.\n\n# no comment\n"""\nx = "# none either"\ny = 1  # TODO: missing\n'
        expect(pythonFindings(text)).toEqual([])
    })

    it('does not take a triple quote inside a string for a docstring', () => {
        expect(lines(pythonFindings("x = \"'''\"\ny = 1  # hidden\n"))).toEqual([2])
    })

    it('does not take a triple quote inside a comment for a docstring', () => {
        expect(lines(pythonFindings('x = 1  # see """\ny = 2  # hidden\n'))).toEqual([1, 2])
    })
})

describe('scriptFindings', () => {
    it('finds line and block comments but not doc comments or TODOs', () => {
        const text = '/** Doc. */\nconst a = 1 // why\n/* block */\n// TODO: missing\nconst b = 2\n'
        expect(lines(scriptFindings(text, false))).toEqual([2, 3])
    })

    it('leaves addresses and comment openers inside strings alone', () => {
        expect(scriptFindings("const u = 'https://calltaker.chojo.dev'\nconst t = `/* no */`\n", false)).toEqual([])
    })

    it('reads quotes inside a regular expression as part of it', () => {
        expect(lines(scriptFindings("const r = /[^']*/\nconst a = 1\n// hidden\n", false))).toEqual([3])
        expect(scriptFindings("const r = /'/\nconst u = 'http://x'\n", false)).toEqual([])
        expect(lines(scriptFindings('const r = text.match(/"/g)\nconst q = a / b // divided\n', false))).toEqual([2])
    })

    it('ends a plain string at the end of its line and counts escaped line breaks', () => {
        expect(lines(scriptFindings("const s = 'open\nconst a = 1 // here\n", false))).toEqual([2])
        expect(lines(scriptFindings('const s = `a\\\nb`\n// x\n', false))).toEqual([3])
        expect(lines(pythonFindings('s = "a\\\nb"\n# x\n'))).toEqual([3])
    })

    it('finds template comments and reads only the script of a component as code', () => {
        const text = '<script setup lang="ts">\nconst a = 1 // why\n</script>\n\n<template>\n    <!-- gone -->\n    <a href="https://x.de">x</a>\n</template>\n'
        expect(lines(scriptFindings(text, true))).toEqual([2, 6])
    })
})
