/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {resolve} from 'node:path'
import {leafKeys, localeMessagesOf, messagesOf} from './locale-parser.mjs'

/** The option schema of one catalogue file: its path, the key it is merged in under, its language. */
export const LOCALE_ENTRY = {
    type: 'object',
    properties: {file: {type: 'string'}, prefix: {type: 'string'}, language: {type: 'string'}},
    required: ['file'],
    additionalProperties: false,
}

/**
 * The locale files a rule is given, resolved against the directory ESLint runs in.
 *
 * <p>`catalogues` lists the files the messages are made of, each with its language and the key it
 * is merged in under. Files of one language make up its messages together; each language stands on
 * its own.
 *
 * @param context the rule context
 * @param options the rule's options
 * @returns the files, absolute
 */
export function localeFiles(context, options) {
    return {
        catalogues: (options.catalogues ?? []).map(entry => ({
            file: resolve(context.cwd, entry.file),
            prefix: entry.prefix ?? '',
            language: entry.language ?? '',
        })),
    }
}

/**
 * Every leaf key of the file being linted, with the property that defines it.
 *
 * @param program the JSON AST the locale parser produced
 * @param prefix the key the file is merged in under
 * @returns the properties by dotted key, in source order
 */
export function definedProperties(program, prefix) {
    const found = new Map()
    collect(program.body[0].expression, prefix, found)
    return found
}

/**
 * Every leaf key of the messages of one language, with the file being linted read from its AST
 * rather than from disk, so a rule sees what the editor holds.
 *
 * @param files the files of the language
 * @param current the absolute path of the file being linted
 * @param program its JSON AST
 * @returns the keys
 */
export function catalogueKeys(files, current, program) {
    const keys = new Set()
    for (const {file, prefix} of files) {
        const messages = file === current ? messagesOf(program) : localeMessagesOf(file)
        for (const key of leafKeys(messages, prefix)) keys.add(key)
    }
    return keys
}

/**
 * The name of a property's key.
 *
 * @param property the JSON AST property
 * @returns the name
 */
function nameOf(property) {
    return property.key.type === 'JSONIdentifier' ? property.key.name : String(property.key.value)
}

/**
 * Walks an object of the JSON AST, recording its leaves.
 *
 * @param object the object
 * @param path the key it sits under
 * @param found the leaves so far
 */
function collect(object, path, found) {
    for (const property of object.properties) {
        const key = path ? `${path}.${nameOf(property)}` : nameOf(property)
        if (property.value.type === 'JSONObjectExpression') collect(property.value, key, found)
        else found.set(key, property)
    }
}
