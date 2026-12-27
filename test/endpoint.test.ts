/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {describe, expect, it, vi} from 'vitest'
import {createPolicySource, endpointUrl} from '../src/theme/endpoint'

/** @vitest-environment node */
describe('theme endpoint', () => {
    it('joins a path with the backend and keeps an absolute URL', () => {
        expect(endpointUrl('/api/v1/theme', 'http://backend:8080/')).toBe('http://backend:8080/api/v1/theme')
        expect(endpointUrl('https://example.com/theme', '')).toBe('https://example.com/theme')
        expect(endpointUrl('/api/v1/theme', '')).toBeNull()
        expect(endpointUrl('', 'http://backend')).toBeNull()
    })

    it('lays the answer over the base and keeps it for a minute', async () => {
        const fetcher = vi.fn(async () => Response.json({defaultTheme: 'ocean'}))
        const policyFor = createPolicySource(fetcher as unknown as typeof fetch)

        const first = await policyFor({enabledThemes: ['ocean', 'forest']}, 'http://b/theme', 0)
        await policyFor({}, 'http://b/theme', 59_000)

        expect(first.defaultTheme).toBe('ocean')
        expect(first.enabledThemes).toEqual(['ocean', 'forest'])
        expect(fetcher).toHaveBeenCalledTimes(1)
    })

    it('keeps the last policy, or the base, when the backend does not answer', async () => {
        const fetcher = vi.fn()
            .mockResolvedValueOnce(Response.json({defaultTheme: 'ocean'}))
            .mockRejectedValueOnce(new Error('down'))
        const policyFor = createPolicySource(fetcher as unknown as typeof fetch)

        await policyFor({}, 'http://b/theme', 0)
        expect((await policyFor({}, 'http://b/theme', 61_000)).defaultTheme).toBe('ocean')

        const fresh = createPolicySource(vi.fn().mockResolvedValue(new Response('', {status: 500})) as unknown as typeof fetch)
        expect((await fresh({defaultTheme: 'forest'}, 'http://b/theme', 0)).defaultTheme).toBe('forest')
    })
})

/** @vitest-environment node */
describe('theme endpoint under load', () => {
    it('shares one fetch between renders and waits before asking a failing backend again', async () => {
        let answer: (response: Response) => void = () => {}
        const fetcher = vi.fn(() => new Promise<Response>(resolve => {
            answer = resolve
        }))
        const policyFor = createPolicySource(fetcher as unknown as typeof fetch)

        const first = policyFor({}, 'http://b/theme', 0)
        const second = policyFor({}, 'http://b/theme', 0)
        answer(new Response('', {status: 503}))
        await Promise.all([first, second])
        await policyFor({}, 'http://b/theme', 5_000)

        expect(fetcher).toHaveBeenCalledTimes(1)
        void policyFor({}, 'http://b/theme', 11_000)
        expect(fetcher).toHaveBeenCalledTimes(2)
    })
})
