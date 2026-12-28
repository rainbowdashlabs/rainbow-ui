/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import type {ModuleHooks} from '@nuxtjs/i18n'
import {
    addComponentsDir,
    addImportsDir,
    addPlugin,
    addRendererPlugin,
    addVitePlugin,
    createResolver,
    defineNuxtModule,
} from '@nuxt/kit'
import tailwindcss from '@tailwindcss/vite'
import {defu} from 'defu'
import type {ThemePolicyLayer} from '../theme/policy'
import type {ThemeDefinition} from '../theme/themes'

/**
 * Options of the rainbow-ui Nuxt module, set under `rainbowUi` in `nuxt.config.ts`.
 */
export interface ModuleOptions {
    /** Prefix for the auto-imported component names. Empty registers them as they are named. */
    prefix: string
    /** Whether the module adds the kit's stylesheet. Off when the app imports it from its own entry. */
    css: boolean
    /** Whether the module adds the Tailwind Vite plugin. Off when the app adds Tailwind itself. */
    tailwind: boolean
    /** Where the theme comes from. */
    theme: ThemeModuleOptions
}

/** Theme options of the module. */
export interface ThemeModuleOptions {
    /**
     * The backend endpoint serving the app's {@link ThemePolicyLayer} as JSON, fetched on the server
     * and cached for a minute. A path is joined with the runtime config `rainbowUi.backendUrl`, else
     * the app's `backendUrl`. Empty uses the policy below alone.
     */
    endpoint: string
    /** The app's own policy, beneath what the endpoint returns, e.g. the themes it offers at all. */
    policy: ThemePolicyLayer
    /** The app's own themes by key, offered next to the stock ones. */
    themes?: Record<string, ThemeDefinition>
}

type RegisterI18nModule = Parameters<ModuleHooks['i18n:registerModule']>[0]
type I18nModuleConfig = Parameters<RegisterI18nModule>[0]

/** The languages the kit has texts for, each with the file holding them. */
const KIT_LANGUAGES = {de: 'de.ts', en: 'en.ts'} as const

/**
 * Packages the kit's source imports that hold app-wide state. Apps depend on the kit by path, so
 * without deduplication the kit's own copies would load beside the app's.
 */
const SHARED_PACKAGES = [
    'vue',
    'vue-i18n',
    'vue-router',
    'reka-ui',
    '@vueuse/core',
    '@fortawesome/fontawesome-svg-core',
    '@fortawesome/vue-fontawesome',
]

/**
 * Dependencies the server bundle leaves to the server's own `node_modules`. `isomorphic-dompurify` brings `jsdom`, which
 * loads a worker file next to its own code; inlined into the bundle of an app that uses the kit by path, that file is
 * missing and every page rendering markdown on the server fails.
 */
const SERVER_EXTERNAL_PACKAGES = ['isomorphic-dompurify']

/** Dependencies of the kit that Vite bundles ahead, so the first page drawing one does not reload the dev server. */
const PREBUNDLED_PACKAGES = ['vue-draggable-plus', 'marked', 'isomorphic-dompurify', 'diff']

/**
 * FontAwesome keeps its icon library in module state. The server bundle has to inline it, or the kit
 * registers its icons in one copy while the components draw from another and find none.
 */
/**
 * Files Nitro leaves to Node instead of compiling. Nitro skips everything under `node_modules`, but the kit ships its
 * server plugin as TypeScript, so its own files are compiled like the app's.
 */
export const NITRO_ESBUILD_EXCLUDE = /node_modules\/(?!@rainbowdashlabs\/rainbow-ui\/)/

const FONTAWESOME_PACKAGES = [
    '@fortawesome/fontawesome-svg-core',
    '@fortawesome/free-brands-svg-icons',
    '@fortawesome/free-solid-svg-icons',
    '@fortawesome/vue-fontawesome',
]

/**
 * The app's locale codes the kit has texts for, each with the kit's file. A locale matches by its
 * code or its language, so `de-DE` gets the German texts; a locale the kit has no texts for is left
 * out, and the kit never adds a locale the app does not have.
 */
export function kitLocales(appLocales: unknown[]): {code: string; file: string}[] {
    return appLocales.flatMap(locale => {
        const code = typeof locale === 'string' ? locale : (locale as {code?: string}).code
        const language = typeof locale === 'string' ? undefined : (locale as {language?: string}).language
        if (!code) return []
        const base = (language ?? code).toLowerCase().split('-')[0] as string
        const file = KIT_LANGUAGES[base as keyof typeof KIT_LANGUAGES]
        return file ? [{code, file}] : []
    })
}

/**
 * Registers the kit's components and composables for auto-import, adds its stylesheet, Tailwind and
 * its i18n messages. Pieces in a `parts` folder only make up other components and stay unregistered.
 * The i18n messages are only registered when the app uses `@nuxtjs/i18n`, which calls the hook.
 */
export default defineNuxtModule<ModuleOptions>({
    meta: {
        name: '@rainbowdashlabs/rainbow-ui',
        configKey: 'rainbowUi',
        compatibility: {nuxt: '>=4.7.0'},
    },
    defaults: {
        prefix: '',
        css: true,
        tailwind: true,
        theme: {endpoint: '', policy: {}, themes: {}},
    },
    setup(options, nuxt) {
        const {resolve} = createResolver(import.meta.url)

        nuxt.options.build.transpile.push('@rainbowdashlabs/rainbow-ui')
        const nitro = nuxt.options.nitro as {externals?: {inline?: string[]}, esbuild?: {options?: {exclude?: RegExp}}}
        nitro.externals = defu(nitro.externals, {inline: FONTAWESOME_PACKAGES})
        nitro.esbuild = defu(nitro.esbuild, {options: {exclude: NITRO_ESBUILD_EXCLUDE}})
        nuxt.options.vite.optimizeDeps = defu(nuxt.options.vite.optimizeDeps, {include: [...FONTAWESOME_PACKAGES, ...PREBUNDLED_PACKAGES]})
        nuxt.options.vite.ssr = defu(nuxt.options.vite.ssr, {external: SERVER_EXTERNAL_PACKAGES})

        for (const dir of ['../components', '../discord']) {
            addComponentsDir({path: resolve(dir), pathPrefix: false, prefix: options.prefix, extensions: ['vue'], ignore: ['**/parts/**', '**/*.test.ts']})
        }

        addImportsDir([resolve('../composables'), resolve('../util')])

        if (options.css) nuxt.options.css.unshift('@fortawesome/fontawesome-svg-core/styles.css', resolve('../style.css'))

        if (options.tailwind) addVitePlugin(tailwindcss())

        nuxt.hook('vite:extendConfig', config => {
            const resolveConfig = config.resolve as {dedupe?: string[]} | undefined
            if (resolveConfig) resolveConfig.dedupe = [...new Set([...(resolveConfig.dedupe ?? []), ...SHARED_PACKAGES])]
            const allow = config.server?.fs?.allow
            if (allow) allow.push(resolve('../..'))
        })

        nuxt.hook('i18n:registerModule', (register: RegisterI18nModule) => {
            const locales = kitLocales(nuxt.options.i18n?.locales ?? [])
            if (locales.length > 0) register({langDir: resolve('../i18n'), locales} as I18nModuleConfig)
        })

        Object.assign(nuxt.options.runtimeConfig, {
            rainbowUi: {
                themeEndpoint: options.theme.endpoint,
                backendUrl: '',
                ...(nuxt.options.runtimeConfig.rainbowUi as object | undefined),
            },
        })
        Object.assign(nuxt.options.runtimeConfig.public, {
            rainbowUi: {
                themePolicy: options.theme.policy,
                themes: options.theme.themes ?? {},
                ...(nuxt.options.runtimeConfig.public.rainbowUi as object | undefined),
            },
        })

        addPlugin(resolve('./runtime/plugin'))
        addRendererPlugin(resolve('./runtime/server/theme'))
    },
})
