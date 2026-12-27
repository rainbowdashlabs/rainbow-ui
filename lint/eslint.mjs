/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import js from '@eslint/js'
import vueI18n from '@intlify/eslint-plugin-vue-i18n'
import {createNodeResolver, importX} from 'eslint-plugin-import-x'
import vue from 'eslint-plugin-vue'
import vueA11y from 'eslint-plugin-vuejs-accessibility'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import * as localeParser from './i18n/locale-parser.mjs'
import {localeSnapshots} from './i18n/locales.mjs'
import rainbow from './plugin.mjs'
import {INLINE_STATE_TYPE, restrictSyntax} from './restrictions.mjs'

/**
 * Vue's rules as the kit's components are written: script, template, style; an element with
 * nothing inside closes itself; no `v-html`. Layout is left to the author, and so is a default for
 * an optional prop, whose type already holds `undefined`.
 */
const VUE_RULES = {
    'vue/block-order': ['error', {order: ['script', 'template', 'style']}],
    'vue/html-self-closing': ['error', {html: {void: 'always', normal: 'always', component: 'always'}, svg: 'always', math: 'always'}],
    'vue/no-v-html': 'error',
    'vue/multi-word-component-names': 'off',
    'vue/html-indent': 'off',
    'vue/html-closing-bracket-spacing': 'off',
    'vue/html-closing-bracket-newline': 'off',
    'vue/singleline-html-element-content-newline': 'off',
    'vue/multiline-html-element-content-newline': 'off',
    'vue/max-attributes-per-line': 'off',
    'vue/first-attribute-linebreak': 'off',
    'vue/require-default-prop': 'off',
}

/** The kit's inputs, which a `label` wrapped around one is the label of. */
const KIT_CONTROLS = [
    'CheckboxInput', 'ChoiceCards', 'ColorInput', 'ColorPickerInput', 'CompactToggle', 'DateInput', 'DateTimeInput',
    'DateTimeRangeInput', 'DecimalInput', 'EmailInput', 'FileInput', 'IconSelectInput', 'MultiSelectInput', 'NumberInput',
    'PasswordInput', 'QuantityStepper', 'RadioInput', 'SearchInput', 'SearchSelectInput', 'SelectInput', 'SliderInput',
    'TagPicker', 'TextAreaInput', 'TextInput', 'TimeInput', 'TimeShortInput', 'ToggleInput', 'ToggleSwitch',
]

/**
 * Text that reads the same in every language and so needs no catalogue entry: a run without
 * letters, the empty string included, a number with its unit, an upper-case code.
 */
const LANGUAGE_NEUTRAL_TEXT = [
    '[\\p{N}\\p{P}\\p{S}\\s]*',
    '[<>≤≥]?\\s?\\d[\\d.,:]*\\s?(?:ms|s|min|h|m|km|%)?',
    '[A-Z0-9]+(?:[-./][A-Z0-9]+)*\\.?',
]

/** Files that run in Node rather than in the browser: configs, build and lint scripts. */
const NODE_FILES = ['*.config.{ts,mjs,js}', 'scripts/**/*.{mjs,js,ts}', 'tools/**/*.{mjs,js,ts}']

/**
 * The `import-x/no-restricted-paths` zones of one layer.
 *
 * @param src the source directory
 * @param layer the layer and the layers above it, which it may not import from
 * @returns the zones its files are held to
 */
function layerZones(src, {layer, above}) {
    return above.map(from => ({
        target: `./${src}/${layer}`,
        from: `./${src}/${from}`,
        message: `${layer}/ may not import from ${from}/.`,
    }))
}

/**
 * The rules about the catalogues: every key used exists in every language, no text is written into a
 * template instead, the catalogues have no plurals and no key nobody uses.
 *
 * @param src the source directory
 * @param catalogues the catalogue module of each language
 * @param cwd the directory ESLint runs in
 * @param plurals whether the catalogues may hold vue-i18n plural messages
 * @returns the config entries
 */
async function i18nConfigs(src, catalogues, cwd, plurals) {
    const snapshots = await localeSnapshots(catalogues, cwd)
    const files = Object.values(catalogues)
    const entries = Object.entries(catalogues).map(([language, file]) => ({file, language}))
    const sourceRule = {
        name: 'rainbow/vue-i18n',
        files: [`${src}/**/*.{ts,vue}`],
        ignores: [...files, `${src}/**/*.test.ts`],
        plugins: {'@intlify/vue-i18n': vueI18n},
        rules: {'@intlify/vue-i18n/no-missing-keys': 'error'},
    }
    const rawText = {
        name: 'rainbow/raw-text',
        files: [`${src}/**/*.vue`],
        plugins: {'@intlify/vue-i18n': vueI18n},
        rules: {
            '@intlify/vue-i18n/no-raw-text': ['error', {
                ignorePattern: `^(?:${LANGUAGE_NEUTRAL_TEXT.join('|')})$`,
                ignoreNodes: ['code'],
                attributes: {'/.+/': ['aria-label', 'title', 'placeholder', 'alt', 'label']},
            }],
        },
    }
    const locales = {
        name: 'rainbow/locales',
        files,
        languageOptions: {parser: localeParser},
        plugins: {'@intlify/vue-i18n': vueI18n},
        settings: {'vue-i18n': {localeDir: [snapshots, ...files], messageSyntaxVersion: '^11.0.0'}},
        rules: {
            '@intlify/vue-i18n/valid-message-syntax': 'error',
            ...(plurals ? {} : {'rainbow/i18n-no-plural-messages': 'error'}),
            'rainbow/i18n-unused-keys': ['error', {sources: src, catalogues: entries}],
            'rainbow/i18n-same-keys': ['error', {catalogues: entries}],
        },
    }
    return {settings: {'vue-i18n': {localeDir: snapshots, messageSyntaxVersion: '^11.0.0'}}, configs: [sourceRule, rawText, locales]}
}

/**
 * Leaves the catalogue modules to the locale rules: the locale parser hands ESLint a JSON AST, which
 * no rule written for a script can read.
 *
 * @param files the catalogue modules
 * @returns a function adjusting one config entry
 */
function keepOffCatalogues(files) {
    return config => {
        if (!files.length || config.name === 'rainbow/locales') return config
        if (!config.rules && !config.processor) return config
        return {...config, ignores: [...(config.ignores ?? []), ...files]}
    }
}

/**
 * The ESLint flat config of an app on the kit, or of the kit itself.
 *
 * <p>Vue, TypeScript and accessibility as recommended, without `no-undef` for TypeScript and Vue
 * files, whose names the type checker resolves, auto-imports included; the kit's Vue conventions, no
 * leftover `console.log`, named state types, no state at module level that a server render would
 * share between requests, functions of at most `maxFunctionLines` lines, and markdown rendered only
 * through the kit's sanitising `renderMarkdown`. Templates use the kit's styled controls rather
 * than raw ones, `ButtonRow` for labelled buttons side by side, an `ActionsMenu` for more than three
 * icon buttons, `RowLink` for rows that open a page, and the confirmation composables for
 * confirmations; pages set their title, and no page or view runs past 500 lines. Outside
 * `components/`, templates repeat no class pattern, stack no dense sections and hold no oversized
 * blocks. With `catalogues`, every user-visible text
 * goes through vue-i18n, every key used exists in every language and each catalogue is checked;
 * without them the project has no i18n. `layers` lists which source directories may not import from
 * which. Paths are relative to the working directory, where ESLint runs.
 *
 * @param {object} [options]
 * @param {string} [options.cwd] the directory ESLint runs in, the working directory by default
 * @param {string} [options.src] the source directory, `src` by default
 * @param {Record<string, string>} [options.catalogues] the catalogue module of each language, such as `{de: 'src/i18n/de.ts', en: 'src/i18n/en.ts'}`
 * @param {boolean} [options.plurals] allow vue-i18n plural messages such as `{n} file | {n} files`; without it a bare `|` in a catalogue is an error
 * @param {{layer: string, above: string[]}[]} [options.layers] import boundaries between source directories
 * @param {number} [options.maxFunctionLines] the longest function allowed, 79 by default
 * @param {string[]} [options.ignores] further files ESLint skips
 * @param {string[]} [options.nodeFiles] further files that run in Node
 * @param {string[]} [options.rawControls] directories or files below `src` that build controls of their own from raw elements
 * @param {string[]} [options.confirmWrappers] composables that wrap `useConfirmAction` or `useConfirmDelete`
 * @param {string[]} [options.layoutRoots] views hosting a sidebar layout whose child pages carry the `ViewContent`
 * @param {string[]} [options.titleCalls] further composables that give a page its title
 * @param {string[]} [options.sanitisedHtml] files allowed `v-html`, for HTML the kit's `renderMarkdown` sanitised
 * @returns {Promise<import('eslint').Linter.Config[]>} the config
 */
export async function rainbowEslint(options = {}) {
    const {
        cwd = process.cwd(), src = 'src', catalogues = {}, plurals = false, layers = [], maxFunctionLines = 79, ignores = [], nodeFiles = [],
        rawControls = [], confirmWrappers = [], layoutRoots = [], titleCalls = [], sanitisedHtml = [],
    } = options
    const catalogueFiles = Object.values(catalogues)
    const i18n = catalogueFiles.length ? await i18nConfigs(src, catalogues, cwd, plurals) : {settings: {}, configs: []}
    return [
        {name: 'rainbow/ignores', ignores: ['node_modules/**', 'dist/**', 'coverage/**', 'public/**', ...ignores]},
        {
            name: 'rainbow/settings',
            settings: {
                'import-x/resolver-next': [createNodeResolver({extensions: ['.ts', '.vue', '.mjs', '.js']})],
                ...i18n.settings,
            },
        },
        {name: 'rainbow/plugin', plugins: {rainbow, 'import-x': importX}},
        js.configs.recommended,
        ...tseslint.configs.recommended,
        ...vue.configs['flat/recommended'],
        {
            name: 'rainbow/vue-parser',
            files: ['**/*.vue'],
            languageOptions: {parserOptions: {parser: tseslint.parser, extraFileExtensions: ['.vue']}},
        },
        {name: 'rainbow/globals', languageOptions: {globals: globals.browser}},
        {name: 'rainbow/typescript-names', files: ['**/*.ts', '**/*.vue'], rules: {'no-undef': 'off'}},
        {name: 'rainbow/node', files: [...NODE_FILES, ...nodeFiles], languageOptions: {globals: {...globals.node}}},
        ...vueA11y.configs['flat/recommended'],
        {
            name: 'rainbow/accessibility',
            files: ['**/*.vue'],
            rules: {
                'vuejs-accessibility/label-has-for': ['error', {required: {some: ['nesting', 'id']}, allowChildren: true, controlComponents: KIT_CONTROLS}],
            },
        },
        {
            name: 'rainbow/test-components',
            files: ['**/*.test.ts'],
            rules: {'vue/one-component-per-file': 'off', 'vue/multi-word-component-names': 'off', 'vue/require-default-prop': 'off'},
        },
        {name: 'rainbow/vue', files: ['**/*.vue'], rules: VUE_RULES},
        ...(sanitisedHtml.length ? [{name: 'rainbow/sanitised-html', files: sanitisedHtml, rules: {'vue/no-v-html': 'off'}}] : []),
        {
            name: 'rainbow/templates',
            files: [`${src}/**/*.vue`],
            rules: {
                'rainbow/button-row': 'error',
                'rainbow/confirm-through-composable': ['error', {wrappers: confirmWrappers}],
                'rainbow/icon-row-menu': 'error',
                'rainbow/no-dead-button-size': ['error', {src}],
                'rainbow/no-stacked-inline-text': ['error', {src}],
                'rainbow/rows-open-pages-as-links': 'error',
                'rainbow/styled-elements': ['error', {src, raw: rawControls}],
                'rainbow/view-content-title': ['error', {layoutRoots}],
            },
        },
        {name: 'rainbow/pages', files: [`${src}/pages/**/*.vue`], rules: {'rainbow/page-title': ['error', {calls: titleCalls}]}},
        {
            name: 'rainbow/markdown',
            files: [`${src}/**/*.{ts,vue}`],
            rules: {
                'no-restricted-imports': ['error', {
                    paths: ['marked', 'isomorphic-dompurify', 'dompurify'].map(name => ({
                        name,
                        message: 'Render markdown with renderMarkdown from the kit, which sanitises what marked produces.',
                    })),
                }],
            },
        },
        {
            name: 'rainbow/module-state',
            files: [`${src}/**/*.{ts,vue}`],
            ignores: [`${src}/**/*.test.ts`, ...catalogueFiles],
            rules: {'rainbow/no-module-state': 'error'},
        },
        {
            name: 'rainbow/console',
            files: [`${src}/**/*.{ts,vue}`],
            rules: {
                'no-restricted-properties': ['error',
                    {object: 'console', property: 'log', message: 'Leftover console.log: remove it.'},
                    {object: 'console', property: 'debug', message: 'Leftover console.debug: remove it.'},
                ],
            },
        },
        ...i18n.configs,
        ...layers.map(layer => ({
            name: `rainbow/layers/${layer.layer}`,
            files: [`${src}/${layer.layer}/**/*.{ts,vue}`],
            rules: {'import-x/no-restricted-paths': ['error', {zones: layerZones(src, layer), basePath: cwd}]},
        })),
        {
            name: 'rainbow/source-size',
            files: [`${src}/**/*.{ts,vue}`],
            ignores: [`${src}/**/*.test.ts`, ...catalogueFiles],
            rules: {'rainbow/max-function-lines': ['error', {max: maxFunctionLines}]},
        },
        {name: 'rainbow/state-types', files: [`${src}/**/*.{ts,vue}`], rules: restrictSyntax(INLINE_STATE_TYPE)},
        {
            name: 'rainbow/view-templates',
            files: [`${src}/**/*.vue`],
            ignores: [`${src}/components/**`],
            rules: {
                'rainbow/repeated-class-pattern': ['error', {src}],
                'rainbow/section-density': 'error',
                'rainbow/template-block-size': 'error',
            },
        },
        {name: 'rainbow/views', files: [`${src}/views/**/*.vue`, `${src}/pages/**/*.vue`], rules: {'max-lines': ['error', {max: 500}]}},
    ].map(keepOffCatalogues(catalogueFiles))
}
