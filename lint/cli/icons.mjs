/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {createJiti} from 'jiti'
import {createReporter, targetFiles} from './lint-utils.mjs'

const KIT_ICONS_MODULE = new URL('../../src/icons/index.ts', import.meta.url).pathname

/** An icon named as a pair, such as `['fas', 'icon-name']`. */
const ICON_PAIR = /\['(fas|fab|ph)',\s*'([a-z0-9-]+)'\]/g

/**
 * `faChevronDown` as `chevron-down`, which is how a file refers to it.
 *
 * @param name the variable FontAwesome exports
 * @returns the icon name
 */
function fontAwesomeName(name) {
    return name.replace(/^fa/, '').replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '')
}

/**
 * `PhFireTruck` as `fire-truck`, which is how a file refers to it. Two runs of capitals rather than one,
 * so that `PhTShirt` becomes `t-shirt`, which the kit's `AppIcon` turns back into `PhTShirt`.
 *
 * @param name the component Phosphor exports
 * @returns the icon name
 */
function phosphorName(name) {
    return name.replace(/^Ph/, '').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

/**
 * The names a module imports from one package.
 *
 * @param content the module's source
 * @param pkg the package
 * @returns the imported names
 */
function importsFrom(content, pkg) {
    return [...content.matchAll(new RegExp(`import\\s*\\{([^}]+)\\}\\s*from\\s*'${pkg.replace('/', '\\/')}'`, 'g'))]
        .flatMap(match => match[1].split(',').map(name => name.trim().split(/\s+as\s+/)[0]).filter(Boolean))
}

/**
 * Every icon a project's plugin modules register: FontAwesome icons passed to `library.add`, solid or
 * brand by the package they come from, and every Phosphor icon imported.
 *
 * @param files the absolute plugin modules
 * @returns the icons, as `set:name`
 */
function projectIcons(files) {
    const icons = new Set()
    for (const file of files) {
        const content = readFileSync(file, 'utf-8')
        const brands = new Set(importsFrom(content, '@fortawesome/free-brands-svg-icons'))
        const added = [...content.matchAll(/library\.add\(([^)]+)\)/g)].flatMap(match => match[1].split(',').map(name => name.trim()).filter(Boolean))
        for (const name of added) icons.add(`${brands.has(name) ? 'fab' : 'fas'}:${fontAwesomeName(name)}`)
        for (const name of importsFrom(content, '@phosphor-icons/vue')) icons.add(`ph:${phosphorName(name)}`)
    }
    return icons
}

/**
 * The icons the kit registers itself.
 *
 * @returns the icons, as `set:name`
 */
async function kitIcons() {
    const jiti = createJiti(import.meta.url)
    const {KIT_ICONS} = await jiti.import(KIT_ICONS_MODULE)
    return new Set(KIT_ICONS.map(icon => `${icon.prefix}:${icon.iconName}`))
}

/**
 * Finds icons a file draws that nothing registers, which show as nothing at all.
 *
 * <p>FontAwesome and Phosphor register icon by icon, so the bundle leaves out what nobody uses; the
 * kit's icons and the project's plugin modules are therefore the whole inventory. Every literal pair
 * such as `['fas', 'pen']` in the sources has to be in it.
 *
 * @param root the absolute repository root
 * @param config `{plugins, sources}`: the plugin modules that register icons, and the targets to scan
 * @returns whether every icon is registered
 */
export async function checkIcons(root, config) {
    const reporter = createReporter(root)
    const registered = new Set([...await kitIcons(), ...projectIcons(config.plugins.map(file => join(root, file)))])
    for (const file of targetFiles(root, config.sources)) {
        const content = readFileSync(file, 'utf-8')
        for (const match of content.matchAll(ICON_PAIR)) {
            const [, set, name] = match
            if (registered.has(`${set}:${name}`)) continue
            const line = content.slice(0, match.index).split('\n').length
            reporter.error(file, line, `Icon '${name}' (${set}) is not registered. Add it to one of ${config.plugins.join(', ')}.`, 'Icons')
        }
    }
    return reporter.finish(`Every icon is registered (${registered.size} known).`)
}
