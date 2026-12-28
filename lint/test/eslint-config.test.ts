/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {ESLint} from 'eslint'
import {describe, expect, it} from 'vitest'
import {rainbowEslint} from '../eslint.mjs'

/**
 * The config the factory builds, applied to a small project written to a temporary folder.
 *
 * @vitest-environment node
 */
const root = mkdtempSync(join(tmpdir(), 'rainbow-eslint-'))
mkdirSync(join(root, 'src', 'model'), {recursive: true})
mkdirSync(join(root, 'src', 'views'), {recursive: true})

/**
 * The rule ids ESLint flags in one file of the temporary project.
 *
 * @param options the factory's options
 * @param file the file's path below the project
 * @param code its source
 * @returns the rule ids, sorted
 */
async function flagged(options: Parameters<typeof rainbowEslint>[0], file: string, code: string): Promise<string[]> {
    writeFileSync(join(root, file), code)
    const eslint = new ESLint({cwd: root, overrideConfigFile: true, overrideConfig: await rainbowEslint(options)})
    const [result] = await eslint.lintFiles([file])
    return result!.messages.map(message => message.ruleId ?? 'fatal').sort()
}

describe('rainbowEslint', () => {
    it('has no i18n rules without a catalogue', async () => {
        const config = await rainbowEslint()
        expect(config.some(entry => entry.name === 'rainbow/locales')).toBe(false)
        expect(config.some(entry => entry.name === 'rainbow/source-size')).toBe(true)
    })

    it('holds components to the kit conventions', async () => {
        const code = '<script setup lang="ts">\nconsole.log(1)\n</script>\n\n<template>\n  <div v-html="x"></div>\n</template>\n'
        const rules = await flagged({}, 'src/views/Page.vue', code)
        expect(rules).toEqual(expect.arrayContaining(['no-restricted-properties', 'vue/html-self-closing', 'vue/no-v-html']))
    })

    it('sends every text of a template through the catalogue when there is one', async () => {
        mkdirSync(join(root, 'src', 'i18n'), {recursive: true})
        writeFileSync(join(root, 'src/i18n/de.ts'), "export default {start: {title: 'Start'}}\n")
        const code = '<script setup lang="ts">\nimport {useI18n} from \'vue-i18n\'\n\nconst {t} = useI18n()\n</script>\n\n<template>\n  <h1>{{ t(\'start.title\') }}</h1>\n  <p>Hallo Welt</p>\n</template>\n'
        const rules = await flagged({cwd: root, catalogues: {de: 'src/i18n/de.ts'}}, 'src/views/Start.vue', code)
        expect(rules).toEqual(['@intlify/vue-i18n/no-raw-text', 'rainbow/styled-elements'])
    })

    it('leaves undefined names in TypeScript to the type checker, which knows the auto-imports', async () => {
        const code = '<script setup lang="ts">\nconst toast = useToast()\ntoast.add({title: \'x\'})\n</script>\n'
        expect(await flagged({}, 'src/views/Toast.vue', code)).not.toContain('no-undef')
        expect(await flagged({}, 'src/plain.mjs', 'export const toast = useToast()\n')).toContain('no-undef')
    })

    it('enforces the import boundaries between layers', async () => {
        writeFileSync(join(root, 'src/views/helper.ts'), 'export const helper = 1\n')
        const code = "import {helper} from '../views/helper'\n\nexport const model = helper\n"
        const rules = await flagged({cwd: root, layers: [{layer: 'model', above: ['views']}]}, 'src/model/state.ts', code)
        expect(rules).toContain('import-x/no-restricted-paths')
    })

    it('checks the catalogue for unused keys and plurals, and the views for missing keys', async () => {
        mkdirSync(join(root, 'src', 'i18n'), {recursive: true})
        writeFileSync(join(root, 'src/i18n/de.ts'), "export default {start: {title: 'Start', unused: 'weg', count: 'ein | zwei'}}\n")
        writeFileSync(join(root, 'src/views/Used.vue'), "<script setup lang=\"ts\">\nimport {useI18n} from 'vue-i18n'\n\nconst {t} = useI18n()\n</script>\n\n<template>\n  <h1>{{ t('start.title') }}</h1>\n  <p>{{ t('start.count') }}</p>\n</template>\n")
        const options = {cwd: root, catalogues: {de: 'src/i18n/de.ts'}}
        const catalogue = await flagged(options, 'src/i18n/de.ts', "export default {start: {title: 'Start', unused: 'weg', count: 'ein | zwei'}}\n")
        expect(catalogue).toEqual(['rainbow/i18n-no-plural-messages', 'rainbow/i18n-unused-keys'])
        const view = "<script setup lang=\"ts\">\nimport {useI18n} from 'vue-i18n'\n\nconst {t} = useI18n()\n</script>\n\n<template>\n  <h1>{{ t('start.nope') }}</h1>\n</template>\n"
        expect(await flagged(options, 'src/views/Missing.vue', view)).toContain('@intlify/vue-i18n/no-missing-keys')
    })

    it('allows plural messages only when asked to', async () => {
        const catalogue = "export default {list: {count: '{n} Alarm | {n} Alarme'}}\n"
        const strict = await flagged({cwd: root, catalogues: {de: 'src/i18n/plurals.ts'}}, 'src/i18n/plurals.ts', catalogue)
        expect(strict).toContain('rainbow/i18n-no-plural-messages')
        const relaxed = await flagged({cwd: root, catalogues: {de: 'src/i18n/plurals.ts'}, plurals: true}, 'src/i18n/plurals.ts', catalogue)
        expect(relaxed).not.toContain('rainbow/i18n-no-plural-messages')
    })

    it('counts repeated class patterns in the configured source directory, outside its components', async () => {
        mkdirSync(join(root, 'app', 'views'), {recursive: true})
        mkdirSync(join(root, 'app', 'components'), {recursive: true})
        const pattern = '<p class="py-4 text-(--text-muted) text-center text-sm">x</p>'
        const template = `<template>\n  <div>\n${`    ${pattern}\n`.repeat(10)}  </div>\n</template>\n`
        const options = {cwd: root, src: 'app'}
        expect(await flagged(options, 'app/views/Page.vue', template)).toContain('rainbow/repeated-class-pattern')
        expect(await flagged(options, 'app/components/Part.vue', template)).not.toContain('rainbow/repeated-class-pattern')
    })

    it('checks every language: a key one of them lacks, and a key one of them does not use', async () => {
        mkdirSync(join(root, 'src', 'i18n'), {recursive: true})
        writeFileSync(join(root, 'src/i18n/de.ts'), "export default {start: {title: 'Start'}}\n")
        writeFileSync(join(root, 'src/i18n/en.ts'), "export default {start: {title: 'Start', extra: 'More'}}\n")
        writeFileSync(join(root, 'src/views/Used.vue'), "<script setup lang=\"ts\">\nimport {useI18n} from 'vue-i18n'\n\nconst {t} = useI18n()\n</script>\n\n<template>\n  <p>{{ t('start.title') }}</p>\n</template>\n")
        const options = {cwd: root, catalogues: {de: 'src/i18n/de.ts', en: 'src/i18n/en.ts'}}
        expect(await flagged(options, 'src/i18n/en.ts', "export default {start: {title: 'Start', extra: 'More'}}\n")).toEqual(['rainbow/i18n-same-keys', 'rainbow/i18n-unused-keys'])
        expect(await flagged(options, 'src/i18n/de.ts', "export default {start: {title: 'Start'}}\n")).toEqual([])
    })

    it('holds pages to a title and templates to the kit components', async () => {
        mkdirSync(join(root, 'src', 'pages'), {recursive: true})
        const untitled = '<template>\n  <div>\n    <button type="button">x</button>\n  </div>\n</template>\n'
        expect(await flagged({cwd: root}, 'src/pages/plain.vue', untitled)).toEqual(['rainbow/page-title', 'rainbow/styled-elements'])
        const raw = {cwd: root, rawControls: ['pickers']}
        mkdirSync(join(root, 'src', 'pickers'), {recursive: true})
        expect(await flagged(raw, 'src/pickers/Own.vue', untitled)).toEqual([])
    })

    it('keeps markdown rendering to the kit and module state out of the server', async () => {
        const code = "import {marked} from 'marked'\n\nexport const cache = new Map<string, string>()\nexport const html = marked('x')\n"
        expect(await flagged({cwd: root}, 'src/model/render.ts', code)).toEqual(['no-restricted-imports', 'rainbow/no-module-state'])
    })

    it('finds a stray @ and an open brace in the catalogue', async () => {
        const catalogue = "export default {mail: 'Schreib an a@b.de', greeting: 'Hallo {name'}\n"
        const rules = await flagged({cwd: root, catalogues: {de: 'src/i18n/broken.ts'}}, 'src/i18n/broken.ts', catalogue)
        const mail = await flagged({cwd: root, catalogues: {de: 'src/i18n/broken.ts'}}, 'src/i18n/broken.ts', "export default {mail: 'Schreib an a@b.de'}\n")
        const brace = await flagged({cwd: root, catalogues: {de: 'src/i18n/broken.ts'}}, 'src/i18n/broken.ts', "export default {greeting: 'Hallo {name'}\n")
        expect([rules, mail, brace].every(found => found.includes('@intlify/vue-i18n/valid-message-syntax'))).toBe(true)
    })

    it('holds pages and views to 500 lines', async () => {
        const long = `<template>\n  <ViewContent title="x">\n${'    <p>1</p>\n'.repeat(500)}  </ViewContent>\n</template>\n`
        expect(await flagged({cwd: root}, 'src/views/Long.vue', long)).toContain('max-lines')
    })

    it('allows v-html only in the files that render sanitised markdown', async () => {
        const code = '<template>\n  <div v-html="html"/>\n</template>\n'
        expect(await flagged({cwd: root, sanitisedHtml: ['src/views/Prose.vue']}, 'src/views/Prose.vue', code)).not.toContain('vue/no-v-html')
        expect(await flagged({cwd: root, sanitisedHtml: ['src/views/Prose.vue']}, 'src/views/Other.vue', code)).toContain('vue/no-v-html')
    })
})
