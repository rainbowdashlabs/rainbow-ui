/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {appSetting} from './appSetting'

/**
 * What kind of failure something was, which decides what the reader should do about it: a missing
 * permission is somebody's to grant, a server that fell over is the operator's to fix.
 */
export const FailureKind = {
    OFFLINE: 'OFFLINE',
    TIMEOUT: 'TIMEOUT',
    SIGNED_OUT: 'SIGNED_OUT',
    DENIED: 'DENIED',
    GONE: 'GONE',
    CONFLICT: 'CONFLICT',
    REJECTED: 'REJECTED',
    TOO_LARGE: 'TOO_LARGE',
    TOO_OFTEN: 'TOO_OFTEN',
    SERVER_FAULT: 'SERVER_FAULT',
    UNKNOWN: 'UNKNOWN',
} as const

export type FailureKindName = (typeof FailureKind)[keyof typeof FailureKind]

/**
 * A failure in the terms a reader can act on.
 *
 * @param kind       what sort of failure it was
 * @param message    what happened, in one sentence
 * @param guidance   what to do about it
 * @param reportable whether this looks like a fault in the app rather than something the reader can put right
 * @param technical  the server's own words, kept for a report
 * @param status     the HTTP status, where there was one
 * @param code       the stable code the backend gave this refusal, where it gave one
 */
export interface Failure {
    kind: FailureKindName
    message: string
    guidance: string
    reportable: boolean
    technical?: string
    status?: number
    code?: string
}

/** A translator, as `useI18n().t` is one. */
export type Translate = (key: string, named?: Record<string, unknown>) => string

/**
 * How an app's backend words its refusals. The default reads `{code, message}` from an axios-style
 * error's `response.data`, or from the thrown value itself.
 */
export interface FailureReader {
    /** The refusal's code from the error body, if any. */
    code(e: unknown): string | undefined
    /** The server's own sentence from the error body, if any. */
    message(e: unknown): string | undefined
    /** The HTTP status, if the request got an answer. */
    status(e: unknown): number | undefined
    /**
     * The reader's own wording of a refusal code, where the app wrote one. Without it the server's
     * sentence shows, or the kind's generic message.
     */
    translateCode?(code: string, t: Translate): string | undefined
}

function body(e: unknown): {code?: unknown; message?: unknown} | undefined {
    const record = e as {response?: {data?: unknown}; data?: unknown} | null | undefined
    const data = record?.response?.data ?? record?.data
    return data && typeof data === 'object' ? data as {code?: unknown; message?: unknown} : undefined
}

/** Reads axios-style errors and fetch-style errors carrying `status` and `data`. */
export const defaultFailureReader: FailureReader = {
    code: e => {
        const code = body(e)?.code
        return typeof code === 'string' && code ? code : undefined
    },
    message: e => {
        const message = body(e)?.message
        return typeof message === 'string' && message.trim() ? message : undefined
    },
    status: e => {
        const record = e as {response?: {status?: unknown}; status?: unknown} | null | undefined
        const status = record?.response?.status ?? record?.status
        return typeof status === 'number' ? status : undefined
    },
}

const reader = appSetting<FailureReader>(defaultFailureReader)

/** Replaces how failures are read, for an app whose backend words its errors differently. */
export function setFailureReader(next: FailureReader) {
    reader.set(next)
}

function kindOf(e: unknown, status: number | undefined): FailureKindName {
    if (status === undefined) return withoutAResponse(e)
    if (status === 401) return FailureKind.SIGNED_OUT
    if (status === 403) return FailureKind.DENIED
    if (status === 404) return FailureKind.GONE
    if (status === 409) return FailureKind.CONFLICT
    if (status === 413) return FailureKind.TOO_LARGE
    if (status === 429) return FailureKind.TOO_OFTEN
    if (status === 408 || status === 504) return FailureKind.TIMEOUT
    if (status >= 500) return FailureKind.SERVER_FAULT
    if (status >= 400) return FailureKind.REJECTED
    return FailureKind.UNKNOWN
}

function withoutAResponse(e: unknown): FailureKindName {
    const shape = (e ?? {}) as {code?: unknown; message?: unknown; name?: unknown}
    const code = typeof shape.code === 'string' ? shape.code : ''
    const message = typeof shape.message === 'string' ? shape.message.toLowerCase() : ''
    if (code === 'ECONNABORTED' || code === 'ETIMEDOUT' || shape.name === 'TimeoutError' || message.includes('timeout')) {
        return FailureKind.TIMEOUT
    }
    if (code === 'ERR_NETWORK' || message.includes('network')) return FailureKind.OFFLINE
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return FailureKind.OFFLINE
    return FailureKind.UNKNOWN
}

function thrownMessage(e: unknown): string | undefined {
    const message = (e as {message?: unknown} | null | undefined)?.message
    return typeof message === 'string' && message.trim() ? message : undefined
}

/**
 * Reads a thrown thing and describes it for the reader: the app's own wording of the refusal code
 * where it has one, else the server's sentence, else the kind's message from `rui.failure`; a server
 * fault always shows the kind's message, never the server's words.
 *
 * @param e the thing that was thrown
 * @param t the translator
 */
export function describeFailure(e: unknown, t: Translate): Failure {
    const current = reader.get()
    const status = current.status(e)
    const code = current.code(e)
    const kind = kindOf(e, status)
    const said = (code ? current.translateCode?.(code, t) : undefined) ?? current.message(e)
    const message = kind === FailureKind.SERVER_FAULT || !said ? t(`rui.failure.${kind}.message`) : said
    const technical = current.message(e) ?? thrownMessage(e)
    return {
        kind,
        message,
        guidance: t(`rui.failure.${kind}.guidance`),
        reportable: kind === FailureKind.SERVER_FAULT || kind === FailureKind.UNKNOWN || kind === FailureKind.TIMEOUT,
        technical: technical && technical !== message ? technical : undefined,
        status,
        code,
    }
}

/** The same failure with a different sentence, where the screen has better words than the server. */
export function saying(failure: Failure, message: string): Failure {
    return {...failure, message}
}

/** What a reader files about a failure, for an app that collects reports. */
export interface ProblemReport {
    summary: string
    kind?: FailureKindName
    status?: number
    technical?: string
    code?: string
}

const problemReporter = appSetting<((problem: ProblemReport) => void) | null>(null)

/**
 * Sets where reports go that readers file from a {@link FailureAlert} that has no `onReport` of its
 * own, so every failure an app shows offers a report once the app collects them. Null offers none.
 * Set it while the app starts: an alert already shown keeps the reporter it found.
 */
export function setProblemReporter(reporter: ((problem: ProblemReport) => void) | null) {
    problemReporter.set(reporter)
}

/** Where reports go when a failure alert has no handler of its own, or null when nobody collects them. */
export function currentProblemReporter(): ((problem: ProblemReport) => void) | null {
    return problemReporter.get()
}
