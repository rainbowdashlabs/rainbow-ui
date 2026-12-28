/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {ButtonStyle, ComponentType, type DiscordChannel, type DiscordEmoji, type DiscordGuild, type DiscordRole, type DiscordUser, type Embed, type TopLevelComponent} from '../../src/discord'

/** What the Discord page of the playground shows, in one language. */
export interface DiscordSamples {
    guilds: DiscordGuild[]
    channels: DiscordChannel[]
    roles: DiscordRole[]
    users: DiscordUser[]
    emojis: DiscordEmoji[]
    markdown: string
    embed: Embed
    components: TopLevelComponent[]
}

const IDS = {users: ['100', '101'], roles: ['200', '201', '202', '203'], channels: ['300', '301', '302', '303', '304', '305']}

function samples(words: {
    owner: string, manager: string, rules: string, general: string, help: string, voice: string, info: string, talk: string, mods: string,
    members: string, admins: string, markdown: string, embedTitle: string, embedText: string, fieldOne: string, fieldTwo: string,
    fieldThree: string, value: string, footer: string, heading: string, beside: string, docs: string, vote: string
}): DiscordSamples {
    return {
        guilds: [
            {id: '1', name: 'Rainbow Dash Labs', accessLabel: words.owner},
            {id: '2', name: 'Krile Tags', accessLabel: words.manager},
            {id: '3', name: 'Lyna Support', accessLabel: words.manager},
        ],
        channels: [
            {id: IDS.channels[0]!, name: words.info, kind: 'CATEGORY'},
            {id: IDS.channels[1]!, name: words.rules, kind: 'NEWS', parent: IDS.channels[0], selectable: true},
            {id: IDS.channels[2]!, name: words.talk, kind: 'CATEGORY'},
            {id: IDS.channels[3]!, name: words.general, kind: 'TEXT', parent: IDS.channels[2], selectable: true},
            {id: IDS.channels[4]!, name: words.help, kind: 'FORUM', parent: IDS.channels[2], selectable: true},
            {id: IDS.channels[5]!, name: words.voice, kind: 'VOICE', parent: IDS.channels[2], selectable: false},
        ],
        roles: [
            {id: IDS.roles[0]!, name: words.admins, color: 0xe74c3c, position: 10},
            {id: IDS.roles[1]!, name: words.mods, color: 0x2ecc71, position: 8},
            {id: IDS.roles[2]!, name: 'Krile', color: 0x5865f2, position: 6, managed: true},
            {id: IDS.roles[3]!, name: words.members, color: 0, position: 1},
        ],
        users: [
            {id: IDS.users[0]!, name: 'Nora', color: 0xe74c3c},
            {id: IDS.users[1]!, name: 'Krile', bot: true, color: 0x5865f2},
        ],
        emojis: [],
        markdown: words.markdown,
        embed: {
            title: words.embedTitle,
            url: 'https://github.com/rainbowdashlabs/rainbow-ui',
            description: words.embedText,
            color: 0x5865f2,
            author: {name: 'Krile'},
            fields: [
                {name: words.fieldOne, value: words.value, inline: true},
                {name: words.fieldTwo, value: words.value, inline: true},
                {name: words.fieldThree, value: words.value},
            ],
            footer: {text: words.footer},
            timestamp: '2026-12-24T18:00:00Z',
        },
        components: [{
            type: ComponentType.CONTAINER,
            accent_color: 0xe74c3c,
            components: [
                {type: ComponentType.TEXT_DISPLAY, content: words.heading},
                {
                    type: ComponentType.SECTION,
                    components: [{type: ComponentType.TEXT_DISPLAY, content: words.beside}],
                    accessory: {type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: words.docs, url: 'https://github.com/rainbowdashlabs/rainbow-ui'},
                },
                {type: ComponentType.SEPARATOR, divider: true, spacing: 1},
                {
                    type: ComponentType.ACTION_ROW,
                    components: [
                        {type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: 'GitHub', url: 'https://github.com/rainbowdashlabs'},
                        {type: ComponentType.BUTTON, style: ButtonStyle.PRIMARY, label: words.vote, custom_id: 'vote'},
                    ],
                },
            ],
        }],
    }
}

/** The samples by language. */
export const DISCORD_SAMPLES: Record<string, DiscordSamples> = {
    en: samples({
        owner: 'Owner', manager: 'Manager', rules: 'rules', general: 'general', help: 'help', voice: 'Lounge', info: 'Information',
        talk: 'Talk', mods: 'Moderators', members: 'Members', admins: 'Admins',
        markdown: `# Release notes\n**Bold**, *italic*, __underlined__, ~~struck~~ and ||a spoiler||.\n> A quote for <@${IDS.users[0]}> and <@&${IDS.roles[1]}>\nSee <#${IDS.channels[3]}> or [the docs](https://github.com/rainbowdashlabs/rainbow-ui).\n- \`inline code\`\n- released <t:1767225600:R>\n\`\`\`ts\nconst kit = 'rainbow-ui'\n\`\`\`\n-# Written with the kit.`,
        embedTitle: 'A tag embed', embedText: 'Embeds hold **markdown** too, with <@&' + IDS.roles[0] + '>.',
        fieldOne: 'Inline', fieldTwo: 'Also inline', fieldThree: 'Full width', value: 'A value', footer: 'Krile',
        heading: '## Components V2', beside: 'A section with a link button beside it.', docs: 'Docs', vote: 'Vote',
    }),
    de: samples({
        owner: 'Eigentümer', manager: 'Verwaltung', rules: 'regeln', general: 'allgemein', help: 'hilfe', voice: 'Lounge', info: 'Information',
        talk: 'Gespräch', mods: 'Moderation', members: 'Mitglieder', admins: 'Admins',
        markdown: `# Versionshinweise\n**Fett**, *kursiv*, __unterstrichen__, ~~durchgestrichen~~ und ||ein Spoiler||.\n> Ein Zitat für <@${IDS.users[0]}> und <@&${IDS.roles[1]}>\nSiehe <#${IDS.channels[3]}> oder [die Doku](https://github.com/rainbowdashlabs/rainbow-ui).\n- \`Code im Text\`\n- veröffentlicht <t:1767225600:R>\n\`\`\`ts\nconst kit = 'rainbow-ui'\n\`\`\`\n-# Mit dem Kit geschrieben.`,
        embedTitle: 'Ein Tag-Embed', embedText: 'Auch Embeds enthalten **Markdown**, mit <@&' + IDS.roles[0] + '>.',
        fieldOne: 'Nebeneinander', fieldTwo: 'Auch nebeneinander', fieldThree: 'Volle Breite', value: 'Ein Wert', footer: 'Krile',
        heading: '## Components V2', beside: 'Ein Abschnitt mit einem Link-Button daneben.', docs: 'Doku', vote: 'Abstimmen',
    }),
}
