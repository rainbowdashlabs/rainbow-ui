/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {afterEach, describe, expect, it} from 'vitest'
import de from '../i18n/de'
import en from '../i18n/en'
import {defaultFailureReader, describeFailure, FailureKind, setFailureReader} from './failure'

const t = (key: string) => key

afterEach(() => setFailureReader(defaultFailureReader))

/** @vitest-environment node */
describe('describeFailure', () => {
    it('reads status, code and message from an axios-style error', () => {
        const failure = describeFailure({response: {status: 409, data: {code: 'R-001', message: 'Taken.'}}}, t)
        expect(failure).toMatchObject({kind: FailureKind.CONFLICT, status: 409, code: 'R-001', message: 'Taken.'})
        expect(failure.guidance).toBe('rui.failure.CONFLICT.guidance')
        expect(failure.reportable).toBe(false)
    })

    it('reads a fetch-style error carrying status and data', () => {
        expect(describeFailure({status: 403, data: {code: 'D-1'}}, t)).toMatchObject({kind: FailureKind.DENIED, code: 'D-1'})
    })

    it.each([
        [401, FailureKind.SIGNED_OUT], [404, FailureKind.GONE], [413, FailureKind.TOO_LARGE],
        [429, FailureKind.TOO_OFTEN], [408, FailureKind.TIMEOUT], [504, FailureKind.TIMEOUT],
        [500, FailureKind.SERVER_FAULT], [422, FailureKind.REJECTED],
    ])('takes status %i as %s', (status, kind) => {
        expect(describeFailure({response: {status}}, t).kind).toBe(kind)
    })

    it('shows the kit message for a server fault and keeps the server words as technical', () => {
        const failure = describeFailure({response: {status: 500, data: {message: 'NullPointerException'}}}, t)
        expect(failure.message).toBe('rui.failure.SERVER_FAULT.message')
        expect(failure.technical).toBe('NullPointerException')
        expect(failure.reportable).toBe(true)
    })

    it('ignores an HTML body and empty or non-string fields', () => {
        expect(describeFailure({response: {status: 502, data: '<html>Bad gateway</html>'}}, t).message)
            .toBe('rui.failure.SERVER_FAULT.message')
        expect(describeFailure({response: {status: 400, data: {code: 7, message: '  '}}}, t))
            .toMatchObject({message: 'rui.failure.REJECTED.message', code: undefined})
    })

    it('distinguishes offline from timeout without an answer', () => {
        expect(describeFailure({code: 'ERR_NETWORK'}, t).kind).toBe(FailureKind.OFFLINE)
        expect(describeFailure({code: 'ECONNABORTED'}, t).kind).toBe(FailureKind.TIMEOUT)
        expect(describeFailure(new Error('boom'), t)).toMatchObject({kind: FailureKind.UNKNOWN, technical: 'boom'})
    })

    it('prefers the app wording of a code over the server sentence', () => {
        setFailureReader({...defaultFailureReader, translateCode: code => code === 'R-001' ? 'Schon vergeben.' : undefined})
        expect(describeFailure({response: {status: 409, data: {code: 'R-001', message: 'Taken.'}}}, t).message).toBe('Schon vergeben.')
    })

    it('has a message and guidance for every kind in both languages', () => {
        for (const kind of Object.values(FailureKind)) {
            for (const messages of [de, en]) {
                const texts = messages.rui.failure[kind]
                expect(texts.message, kind).toBeTruthy()
                expect(texts.guidance, kind).toBeTruthy()
            }
        }
    })
})
