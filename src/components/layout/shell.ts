/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {inject, onActivated, onBeforeUnmount, onDeactivated, readonly, ref, watch, type InjectionKey, type Ref} from 'vue'
import {appSetting} from '../../util/appSetting'

/** Gives the page being set up its document title; called in the page's setup. */
export type PageTitleWriter = (title: () => string) => void

const pageTitleWriter = appSetting<PageTitleWriter | null>(null)

/**
 * Sets how a page's heading becomes its document title, which a browser tab, a bookmark and a shared
 * link show. The Nuxt module sets it to `useHead`; an app without the module sets its own while it
 * starts, or none, and then titles its pages itself.
 */
export function setPageTitleWriter(writer: PageTitleWriter | null) {
    pageTitleWriter.set(writer)
}

/** What the frame of a page shares with what it holds. */
export interface ShellState {
    /** Whether the sidebar is shrunk to its icons on a wide screen. */
    collapsed: Readonly<Ref<boolean>>
    /** The heading the page in view set for the header, or an empty one. */
    title: Readonly<Ref<string>>
    subtitle: Readonly<Ref<string>>
    claimHeader(): {set(title: string, subtitle: string): void, release(): void}
}

export const SHELL_STATE: InjectionKey<ShellState> = Symbol('rui-shell')

/** The frame's state: what a layout provides to its sidebar, header and pages. */
export function createShellState(collapsed: Ref<boolean>): ShellState {
    const title = ref('')
    const subtitle = ref('')
    const owner = ref<number | null>(null)
    let claims = 0
    return {
        collapsed: readonly(collapsed),
        title: readonly(title),
        subtitle: readonly(subtitle),
        claimHeader() {
            const id = ++claims
            return {
                set(newTitle, newSubtitle) {
                    owner.value = id
                    title.value = newTitle
                    subtitle.value = newSubtitle
                },
                release() {
                    if (owner.value !== id) return
                    owner.value = null
                    title.value = ''
                    subtitle.value = ''
                },
            }
        },
    }
}

/** The state of the frame around the caller, or null outside of one. */
export function useShell(): ShellState | null {
    return inject(SHELL_STATE, null)
}

/**
 * Makes a page's heading its document title, and puts it into the header of the frame around the
 * page for as long as the page is shown, and again each time a page kept alive comes back. Outside
 * of a frame only the title is set.
 */
export function usePageHeading(title: () => string, subtitle: () => string | undefined) {
    pageTitleWriter.get()?.(title)
    const shell = useShell()
    if (!shell) return
    let claim = shell.claimHeader()
    watch(() => [title(), subtitle() ?? ''] as const, ([titleValue, subtitleValue]) => claim.set(titleValue, subtitleValue), {immediate: true})
    onActivated(() => {
        claim.release()
        claim = shell.claimHeader()
        claim.set(title(), subtitle() ?? '')
    })
    onDeactivated(() => claim.release())
    onBeforeUnmount(() => claim.release())
}
