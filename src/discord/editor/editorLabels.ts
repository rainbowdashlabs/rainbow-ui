/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {computed, inject, provide, toValue, type ComputedRef, type InjectionKey, type MaybeRefOrGetter} from 'vue'
import {useI18n} from 'vue-i18n'
import type {ComponentKind} from '../validate'
import type {EmbedBlock} from '../embedBlocks'
import type {FormatKey} from './formatting'

/** Texts of the issues an editor marks. */
export interface IssueLabels {
    tooLong: (actual: number, limit: number) => string
    tooMany: (actual: number, limit: number) => string
    tooFew: (actual: number, limit: number) => string
    notAllowed: string
    required: string
    invalid: string
}

/** Every text the Discord editors show, each one replaceable by the app. */
export interface DiscordEditorLabels {
    blocks: string
    json: string
    content: string
    addEmbed: string
    remove: string
    spoiler: string
    embed: (number: number) => string
    characters: (count: number, limit: number) => string
    components: (count: number, limit: number) => string
    fieldName: string
    fieldValue: string
    inline: string
    addField: string
    link: string
    iconUrl: string
    footerText: string
    accent: string
    accessory: string
    text: string
    label: string
    url: string
    style: string
    stylePrimary: string
    styleSecondary: string
    styleSuccess: string
    styleDanger: string
    customId: string
    description: string
    divider: string
    spacing: string
    spacingSmall: string
    spacingLarge: string
    picture: string
    fileHelp: string
    jsonLabel: string
    jsonSyntax: string
    jsonShape: string
    kinds: Record<ComponentKind, string>
    embedBlocks: Record<EmbedBlock, string>
    formats: Record<FormatKey, string>
    issues: IssueLabels
}

type Grouped = 'kinds' | 'embedBlocks' | 'formats' | 'issues'

/** Texts an app replaces: any of them, and any entry of the grouped ones. */
export type DiscordEditorLabelsInput = Partial<Omit<DiscordEditorLabels, Grouped>> & {
    [K in Grouped]?: Partial<DiscordEditorLabels[K]>
}

const GROUPED: readonly Grouped[] = ['kinds', 'embedBlocks', 'formats', 'issues']

function defined<T extends object>(value: T | null | undefined): Partial<T> {
    return Object.fromEntries(Object.entries(value ?? {}).filter(([, entry]) => entry !== undefined)) as Partial<T>
}

function merged(base: DiscordEditorLabels, input: DiscordEditorLabelsInput | null | undefined): DiscordEditorLabels {
    if (!input) return base
    const result = {...base, ...defined(Object.fromEntries(Object.entries(input).filter(([key]) => !GROUPED.includes(key as Grouped))))}
    for (const group of GROUPED) {
        result[group] = {...base[group], ...defined(input[group])} as never
    }
    return result as DiscordEditorLabels
}

const EDITOR_LABELS: InjectionKey<ComputedRef<DiscordEditorLabels>> = Symbol('rui-discord-editor-labels')

type Translate = ReturnType<typeof useI18n>['t']

function kitLabels(t: Translate): DiscordEditorLabels {
    return {
        blocks: t('rui.discord.editor.blocks'),
        json: t('rui.discord.editor.json'),
        content: t('rui.discord.editor.content'),
        addEmbed: t('rui.discord.editor.addEmbed'),
        remove: t('rui.common.remove'),
        spoiler: t('rui.discord.spoiler'),
        embed: number => t('rui.discord.editor.embed', {number}),
        characters: (count, limit) => t('rui.discord.editor.characters', {count, limit}),
        components: (count, limit) => t('rui.discord.editor.components', {count, limit}),
        fieldName: t('rui.discord.embed.name'),
        fieldValue: t('rui.discord.embed.value'),
        inline: t('rui.discord.embed.inline'),
        addField: t('rui.discord.embed.addField'),
        link: t('rui.discord.embed.link'),
        iconUrl: t('rui.discord.embed.iconUrl'),
        footerText: t('rui.discord.embed.text'),
        accent: t('rui.discord.component.accent'),
        accessory: t('rui.discord.component.accessory'),
        text: t('rui.discord.component.text'),
        label: t('rui.discord.component.label'),
        url: t('rui.discord.component.url'),
        style: t('rui.discord.component.style'),
        stylePrimary: t('rui.discord.component.stylePrimary'),
        styleSecondary: t('rui.discord.component.styleSecondary'),
        styleSuccess: t('rui.discord.component.styleSuccess'),
        styleDanger: t('rui.discord.component.styleDanger'),
        customId: t('rui.discord.component.customId'),
        description: t('rui.discord.component.description'),
        divider: t('rui.discord.component.divider'),
        spacing: t('rui.discord.component.spacing'),
        spacingSmall: t('rui.discord.component.spacingSmall'),
        spacingLarge: t('rui.discord.component.spacingLarge'),
        picture: t('rui.discord.component.picture'),
        fileHelp: t('rui.discord.component.fileHelp'),
        jsonLabel: t('rui.discord.json.label'),
        jsonSyntax: t('rui.discord.json.syntax'),
        jsonShape: t('rui.discord.json.shape'),
        ...groupedKitLabels(t),
    }
}

function groupedKitLabels(t: Translate): Pick<DiscordEditorLabels, Grouped> {
    return {
        kinds: {
            container: t('rui.discord.component.container'),
            textDisplay: t('rui.discord.component.textDisplay'),
            section: t('rui.discord.component.section'),
            thumbnail: t('rui.discord.component.thumbnail'),
            mediaGallery: t('rui.discord.component.mediaGallery'),
            separator: t('rui.discord.component.separator'),
            actionRow: t('rui.discord.component.actionRow'),
            linkButton: t('rui.discord.component.linkButton'),
            button: t('rui.discord.component.button'),
            file: t('rui.discord.component.file'),
        },
        embedBlocks: {
            author: t('rui.discord.embed.author'),
            title: t('rui.discord.embed.title'),
            description: t('rui.discord.embed.description'),
            color: t('rui.discord.embed.color'),
            fields: t('rui.discord.embed.fields'),
            image: t('rui.discord.embed.image'),
            thumbnail: t('rui.discord.embed.thumbnail'),
            footer: t('rui.discord.embed.footer'),
            timestamp: t('rui.discord.embed.timestamp'),
        },
        formats: {
            bold: t('rui.discord.format.bold'),
            italic: t('rui.discord.format.italic'),
            underline: t('rui.discord.format.underline'),
            strike: t('rui.discord.format.strike'),
            spoiler: t('rui.discord.format.spoiler'),
            code: t('rui.discord.format.code'),
            codeBlock: t('rui.discord.format.codeBlock'),
            quote: t('rui.discord.format.quote'),
            heading: t('rui.discord.format.heading'),
            subtext: t('rui.discord.format.subtext'),
            list: t('rui.discord.format.list'),
            link: t('rui.discord.format.link'),
        },
        issues: {
            tooLong: (actual, limit) => t('rui.discord.issue.tooLong', {actual, limit}),
            tooMany: (actual, limit) => t('rui.discord.issue.tooMany', {actual, limit}),
            tooFew: (actual, limit) => t('rui.discord.issue.tooFew', {actual, limit}),
            notAllowed: t('rui.discord.issue.notAllowed'),
            required: t('rui.discord.issue.required'),
            invalid: t('rui.discord.issue.invalid'),
        },
    }
}

/**
 * The editor texts in effect: the kit's own, replaced by what the components around this one set,
 * replaced in turn by `own`. A component that brings texts of its own hands the result down as well,
 * so every block inside it shows the same texts; one without only reads them.
 */
export function useEditorLabels(own?: MaybeRefOrGetter<DiscordEditorLabelsInput | undefined>): ComputedRef<DiscordEditorLabels> {
    const {t} = useI18n()
    const surrounding = inject(EDITOR_LABELS, null)
    if (own === undefined && surrounding) return surrounding
    const labels = computed(() => merged(surrounding?.value ?? kitLabels(t), toValue(own)))
    if (own !== undefined) provide(EDITOR_LABELS, labels)
    return labels
}
