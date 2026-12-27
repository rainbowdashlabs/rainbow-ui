/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {afterEach, describe, expect, it, vi} from 'vitest'
import {mount} from '@vue/test-utils'
import Alert from './Alert.vue'
import FailureAlert from './FailureAlert.vue'
import {setProblemReporter} from '../../util/failure'

/**
 * What a screen reader announces a banner as: an error interrupts, anything else waits its turn.
 *
 * @vitest-environment happy-dom
 */
describe('Alert', () => {
    it('is an alert when it shows an error', () => {
        expect(mount(Alert, {props: {variant: 'error'}}).attributes('role')).toBe('alert')
    })

    it.each(['info', 'success'] as const)('is a status when it is %s', (variant) => {
        expect(mount(Alert, {props: {variant}}).attributes('role')).toBe('status')
    })

    it('makes a failure an alert', () => {
        const wrapper = mount(FailureAlert, {props: {message: 'Die Datei ist zu groß.', expected: true}})

        expect(wrapper.find('[role="alert"]').text()).toContain('Die Datei ist zu groß.')
    })
})

describe('FailureAlert reports', () => {
    const failure = {kind: 'SERVER_FAULT', message: 'Broke.', guidance: 'Try later.', reportable: true, technical: 'NPE', status: 500, code: 'X-1'} as const

    afterEach(() => setProblemReporter(null))

    it('offers no report when nobody collects them', () => {
        expect(mount(FailureAlert, {props: {failure}}).find('[data-testid="failure-report"]').exists()).toBe(false)
    })

    it('hands the report to its own handler', async () => {
        const onReport = vi.fn()
        const wrapper = mount(FailureAlert, {props: {failure, onReport}})
        await wrapper.get('[data-testid="failure-report"]').trigger('click')
        expect(onReport).toHaveBeenCalledWith({summary: 'Broke.', kind: 'SERVER_FAULT', status: 500, technical: 'NPE', code: 'X-1'})
    })

    it('falls back to the app-wide reporter', async () => {
        const reporter = vi.fn()
        setProblemReporter(reporter)
        await mount(FailureAlert, {props: {failure}}).get('[data-testid="failure-report"]').trigger('click')
        expect(reporter).toHaveBeenCalledOnce()
    })
})
