/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/**
 * English texts of the kit, under the `rui` namespace.
 */
export default {
    rui: {
        common: {
            remove: 'Remove',
            moveUp: 'Move up',
            moveDown: 'Move down',
            datePart: 'Date',
            timePart: 'Time',
            endBeforeStart: 'The end must not lie before the start.',
            selectFile: 'Choose file',
            noFileSelected: 'No file chosen',
            close: 'Close',
            cancel: 'Cancel',
            confirm: 'Confirm',
            loading: 'Loading …',
            save: 'Save',
            saving: 'Saving …',
            saved: 'Saved',
            delete: 'Delete',
            edit: 'Edit',
            upload: 'Upload',
            download: 'Download',
            actions: 'Actions',
            error: 'That did not work.',
        },
        dropdown: {
            choose: 'Choose',
            clear: 'Clear selection',
            search: 'Search …',
            selectAll: 'Select all',
            selectNone: 'None',
            add: 'Add',
            noResults: 'No results',
        },
        quantityStepper: {
            less: 'One less',
            more: 'One more',
        },
        toast: {
            dismiss: 'Dismiss notice',
        },
        failure: {
            report: 'Report this problem',
            staleAfterAction: 'That worked, but the page could not be refreshed afterwards.',
            OFFLINE: {
                message: 'No connection to the server.',
                guidance: 'Check your internet connection and try again.',
            },
            TIMEOUT: {
                message: 'The server took too long to answer.',
                guidance: 'Try again in a moment. Your changes may already be saved, so check before making them a second time.',
            },
            SIGNED_OUT: {
                message: 'Your session has expired.',
                guidance: 'Sign in again. You can carry on where you were afterwards.',
            },
            DENIED: {
                message: 'You do not have permission for this.',
                guidance: 'If you think you should, ask whoever grants the permissions.',
            },
            GONE: {
                message: 'This no longer exists.',
                guidance: 'It was probably deleted or moved while this page was open. Reload the page.',
            },
            CONFLICT: {
                message: 'Somebody else changed this in the meantime.',
                guidance: 'Reload the page and look at the current state before making your change again.',
            },
            REJECTED: {
                message: 'The input was not accepted.',
                guidance: 'Check the marked fields and try again.',
            },
            TOO_LARGE: {
                message: 'This is larger than allowed.',
                guidance: 'Choose a smaller file or shorten the content.',
            },
            TOO_OFTEN: {
                message: 'Too many attempts in a short time.',
                guidance: 'Wait a moment and try again.',
            },
            SERVER_FAULT: {
                message: 'Something went wrong on the server.',
                guidance: 'This is not your fault. Try again later; if it keeps happening, please report it.',
            },
            UNKNOWN: {
                message: 'Something did not work, and the reason is unknown.',
                guidance: 'Try again. If it keeps happening, please report it with a short note on what you were doing.',
            },
        },
        theme: {
            toggle: 'Switch between light and dark',
            darkMode: 'Appearance',
            darkModes: {
                system: 'System',
                light: 'Light',
                dark: 'Dark',
            },
            theme: 'Colour scheme',
            feel: 'Corners',
            feels: {
                ROUNDED: 'Rounded',
                CORNERS: 'Square',
            },
            names: {
                ember: 'Ember',
                midnight: 'Midnight',
                fire_red: 'Fire Red',
                forest: 'Forest',
                cherry_blossom: 'Cherry Blossom',
                simple: 'Simple',
                ocean: 'Ocean',
                sunset: 'Sunset',
                fire: 'Fire',
                lavender: 'Lavender',
                cb_protanopia: 'Protanopia (red-weak)',
                cb_deuteranopia: 'Deuteranopia (green-weak)',
                cb_tritanopia: 'Tritanopia (blue-weak)',
                cb_monochrome: 'Achromatopsia (monochrome)',
                transistor: 'Transistor',
            },
        },
    },
}
