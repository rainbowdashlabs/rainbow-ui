/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */
import {mount} from '@vue/test-utils'
import {afterEach, describe, expect, it} from 'vitest'
import {nextTick} from 'vue'
import {setPageTitleWriter} from './shell'
import ViewContent from './ViewContent.vue'

describe('ViewContent', () => {
    afterEach(() => setPageTitleWriter(null))

    it('hands its heading to the page title writer, and follows it', async () => {
        const written: (() => string)[] = []
        setPageTitleWriter(title => written.push(title))
        const wrapper = mount(ViewContent, {props: {title: 'Tags'}})
        expect(written).toHaveLength(1)
        expect(written[0]!()).toBe('Tags')
        await wrapper.setProps({title: 'Repositories'})
        await nextTick()
        expect(written[0]!()).toBe('Repositories')
    })

    it('sets no title without a writer', () => {
        expect(() => mount(ViewContent, {props: {title: 'Tags'}})).not.toThrow()
    })
})
