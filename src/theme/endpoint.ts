/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {resolvePolicy, type ThemePolicy, type ThemePolicyLayer} from './policy'

const CACHE_TTL_MS = 60_000
const FAILURE_TTL_MS = 10_000

/** The theme endpoint as an absolute URL: a path is joined with the backend address, nothing without one. */
export function endpointUrl(endpoint: string, backendUrl: string): string | null {
    if (!endpoint) return null
    if (/^https?:\/\//.test(endpoint)) return endpoint
    if (!backendUrl) return null
    return backendUrl.replace(/\/+$/, '') + '/' + endpoint.replace(/^\/+/, '')
}

/**
 * Fetches an app's policy from its theme endpoint and lays it over the base policy, keeping it for
 * a minute so a page view does not cost a backend round trip. Renders that arrive while a fetch is
 * running share it. A backend that does not answer leaves the last known policy, or the base alone,
 * for ten seconds before it is asked again.
 */
export function createPolicySource(fetcher: typeof fetch = fetch) {
    let cached: {policy: ThemePolicy; expires: number} | null = null
    let pending: Promise<ThemePolicy> | null = null

    async function load(base: ThemePolicyLayer, url: string, now: number): Promise<ThemePolicy> {
        try {
            const response = await fetcher(url, {signal: AbortSignal.timeout(2000), headers: {accept: 'application/json'}})
            if (!response.ok) throw new Error(`theme endpoint answered ${response.status}`)
            const policy = resolvePolicy(base, await response.json() as ThemePolicyLayer)
            cached = {policy, expires: now + CACHE_TTL_MS}
            return policy
        } catch {
            const policy = cached?.policy ?? resolvePolicy(base)
            cached = {policy, expires: now + FAILURE_TTL_MS}
            return policy
        }
    }

    return function policyFor(base: ThemePolicyLayer, url: string | null, now = Date.now()): Promise<ThemePolicy> {
        if (!url) return Promise.resolve(resolvePolicy(base))
        if (cached && cached.expires > now) return Promise.resolve(cached.policy)
        pending ??= load(base, url, now).finally(() => {
            pending = null
        })
        return pending
    }
}
