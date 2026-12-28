/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {library} from '@fortawesome/fontawesome-svg-core'
import {faUser} from '@fortawesome/free-solid-svg-icons'

/**
 * The icons the playground draws beside the kit's own, registered the way an app registers its own.
 */
export default defineNuxtPlugin(() => {
    library.add(faUser)
})
