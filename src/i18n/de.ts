/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
/**
 * German texts of the kit, under the `rui` namespace.
 */
export default {
    rui: {
        common: {
            remove: 'Entfernen',
            moveUp: 'Nach oben',
            moveDown: 'Nach unten',
            datePart: 'Datum',
            timePart: 'Uhrzeit',
            endBeforeStart: 'Das Ende darf nicht vor dem Beginn liegen.',
            selectFile: 'Datei auswählen',
            noFileSelected: 'Keine Datei ausgewählt',
            close: 'Schließen',
            cancel: 'Abbrechen',
            confirm: 'Bestätigen',
            loading: 'Lädt …',
            save: 'Speichern',
            saving: 'Speichert …',
            saved: 'Gespeichert',
            delete: 'Löschen',
            edit: 'Bearbeiten',
            upload: 'Hochladen',
            download: 'Herunterladen',
            actions: 'Aktionen',
            error: 'Das hat nicht funktioniert.',
        },
        dropdown: {
            choose: 'Auswahl',
            clear: 'Auswahl aufheben',
            search: 'Suche …',
            selectAll: 'Alle auswählen',
            selectNone: 'Keine',
            add: 'Hinzufügen',
            noResults: 'Keine Ergebnisse',
        },
        quantityStepper: {
            less: 'Eins weniger',
            more: 'Eins mehr',
        },
        toast: {
            dismiss: 'Hinweis schließen',
        },
        failure: {
            report: 'Diesen Fehler melden',
            staleAfterAction: 'Das hat geklappt, aber die Ansicht konnte danach nicht aktualisiert werden.',
            OFFLINE: {
                message: 'Keine Verbindung zum Server.',
                guidance: 'Prüfe deine Internetverbindung und versuche es dann noch einmal.',
            },
            TIMEOUT: {
                message: 'Der Server hat zu lange nicht geantwortet.',
                guidance: 'Versuche es gleich noch einmal. Deine Eingaben sind möglicherweise schon gespeichert, prüfe das also, bevor du sie ein zweites Mal machst.',
            },
            SIGNED_OUT: {
                message: 'Deine Sitzung ist abgelaufen.',
                guidance: 'Melde dich erneut an. Danach kannst du dort weitermachen, wo du warst.',
            },
            DENIED: {
                message: 'Dafür fehlt dir die Berechtigung.',
                guidance: 'Wenn du meinst, du solltest das dürfen, wende dich an die Person, die die Rechte vergibt.',
            },
            GONE: {
                message: 'Das gibt es nicht mehr.',
                guidance: 'Vermutlich wurde es gelöscht oder verschoben, während diese Seite offen war. Lade die Seite neu.',
            },
            CONFLICT: {
                message: 'In der Zwischenzeit hat es jemand anderes geändert.',
                guidance: 'Lade die Seite neu und schau dir den aktuellen Stand an, bevor du deine Änderung noch einmal machst.',
            },
            REJECTED: {
                message: 'Die Eingabe wurde nicht angenommen.',
                guidance: 'Prüfe die markierten Felder und versuche es dann noch einmal.',
            },
            TOO_LARGE: {
                message: 'Das ist größer als erlaubt.',
                guidance: 'Wähle eine kleinere Datei oder kürze den Inhalt.',
            },
            TOO_OFTEN: {
                message: 'Zu viele Versuche in kurzer Zeit.',
                guidance: 'Warte einen Moment und versuche es dann noch einmal.',
            },
            SERVER_FAULT: {
                message: 'Auf dem Server ist etwas schiefgelaufen.',
                guidance: 'Das ist nicht deine Schuld. Versuche es später noch einmal; bleibt es dabei, melde es bitte.',
            },
            UNKNOWN: {
                message: 'Etwas hat nicht funktioniert, der Grund ist nicht bekannt.',
                guidance: 'Versuche es noch einmal. Bleibt es dabei, melde es bitte mit einer kurzen Beschreibung, was du gerade getan hast.',
            },
        },
        theme: {
            toggle: 'Hell oder dunkel umschalten',
            darkMode: 'Darstellung',
            darkModes: {
                system: 'System',
                light: 'Hell',
                dark: 'Dunkel',
            },
            theme: 'Farbschema',
            feel: 'Ecken',
            feels: {
                ROUNDED: 'Abgerundet',
                CORNERS: 'Eckig',
            },
            names: {
                ember: 'Ember',
                midnight: 'Mitternacht',
                fire_red: 'Feuerrot',
                forest: 'Wald',
                cherry_blossom: 'Kirschblüte',
                simple: 'Schlicht',
                ocean: 'Ozean',
                sunset: 'Sonnenuntergang',
                fire: 'Feuer',
                lavender: 'Lavendel',
                cb_protanopia: 'Protanopie (Rotschwäche)',
                cb_deuteranopia: 'Deuteranopie (Grünschwäche)',
                cb_tritanopia: 'Tritanopie (Blauschwäche)',
                cb_monochrome: 'Achromatopsie (Monochrom)',
                transistor: 'Transistor',
            },
        },
    },
}
