/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import rule from '../rules/page-title.mjs'
import {vueRuleTester} from './rule-tester'

/**
 * A page sets its title through ViewContent or a title composable.
 *
 * @vitest-environment node
 */
const page = (script: string, template: string) => `<script setup lang="ts">\n${script}\n</script>\n<template>${template}</template>`

vueRuleTester().run('page-title', rule, {
    valid: [
        {code: page('', '<ViewContent :title="t(\'x\')"><p>x</p></ViewContent>')},
        {code: page('useSeoMeta({title: \'x\'})', '<div/>')},
        {code: page('', '<div><NuxtPage/></div>')},
        {code: page('', '<SidebarLayout><RouterView/></SidebarLayout>')},
        {code: page('usePageHeading(() => \'x\')', '<div/>')},
        {code: page('useStationPreview(id)', '<div/>'), options: [{calls: ['useStationPreview']}]},
    ],
    invalid: [
        {code: page('const x = 1', '<div><PageHeader>x</PageHeader></div>'), errors: [{messageId: 'untitled'}]},
    ],
})
