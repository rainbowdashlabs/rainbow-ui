/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it} from 'vitest'
import {applyFormat} from './formatting'

describe('applyFormat', () => {
    it('wraps the selection and keeps it selected', () => {
        expect(applyFormat('say hi now', 4, 6, 'bold')).toEqual({text: 'say **hi** now', selectionStart: 6, selectionEnd: 8})
    })

    it('takes the signs away where they already stand around the selection', () => {
        expect(applyFormat('say **hi** now', 6, 8, 'bold')).toEqual({text: 'say hi now', selectionStart: 4, selectionEnd: 6})
    })

    it('leaves a bold mark alone when italic is applied inside it', () => {
        expect(applyFormat('**hi**', 2, 4, 'italic').text).toBe('***hi***')
        expect(applyFormat('***hi***', 3, 5, 'italic').text).toBe('**hi**')
    })

    it('leads every selected line with a line mark, and takes it away again', () => {
        const quoted = applyFormat('a\nb\nc', 0, 3, 'quote')
        expect(quoted.text).toBe('> a\n> b\nc')
        expect(applyFormat(quoted.text, quoted.selectionStart, quoted.selectionEnd, 'quote').text).toBe('a\nb\nc')
    })

    it('fences a code block in', () => {
        expect(applyFormat('x', 0, 1, 'codeBlock').text).toContain('```')
    })
})
