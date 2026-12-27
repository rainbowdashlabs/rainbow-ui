<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts">
import {computed, defineComponent, h, ref, type PropType, type VNodeChild} from 'vue'
import {useI18n} from 'vue-i18n'
import ChannelMention from './ChannelMention.vue'
import MentionChip from './MentionChip.vue'
import RoleMention from './RoleMention.vue'
import UserMention from './UserMention.vue'
import {parseDiscordMarkdown, type BlockNode, type InlineNode} from './markdown/parse'
import {formatTimestamp} from './markdown/timestamp'
import {customEmojiUrl} from './emojiData'
import {useHydrated} from '../composables/useHydrated'
import type {MentionContext} from './types'

/**
 * Discord markdown drawn the way Discord draws it: bold, italic, underline, strike, spoilers that
 * open on a click, inline and block code, quotes, headings 1 to 3, subtext, lists, masked links,
 * mentions, custom emoji and timestamps.
 *
 * <p>Everything is built as Vue nodes and never as HTML, so a text from anybody is safe to show.
 * Mentions are drawn by the names in `mentions`, or by their ids where the app knows none.
 * Links always open in a new tab without an opener. Timestamps are written once the page runs in
 * the browser, on the reader's clock, so a server in another time zone never disagrees with it.
 */
export default defineComponent({
  name: 'DiscordMarkdown',
  props: {
    content: {type: String, required: true},
    mentions: {type: Object as PropType<MentionContext>, default: () => ({})},
    /** The moment relative timestamps are measured from, as milliseconds; now when left out. */
    now: {type: Number, default: undefined},
    /** Draws only the inline formatting, for a title or a button label; code blocks and list items become runs of text. */
    inline: {type: Boolean, default: false},
    /** Draws links as their text, for markdown that already sits inside a link, such as a linked title. */
    links: {type: Boolean, default: true},
    /** Accessible label of a closed spoiler; the kit's text when left out. */
    spoilerLabel: {type: String, default: undefined},
  },
  setup(props) {
    const {locale, t} = useI18n()
    const hydrated = useHydrated()
    const revealed = ref(new Set<string>())
    const blocks = computed(() => parseDiscordMarkdown(props.content))
    const opened = Date.now()
    const moment = computed(() => props.now ?? opened)

    function isoOf(seconds: number): string | undefined {
      const moment = new Date(seconds * 1000)
      return Number.isNaN(moment.getTime()) ? undefined : moment.toISOString()
    }

    function lookup<T extends {id: string}>(list: readonly T[] | undefined, id: string): T | undefined {
      return list?.find(entry => entry.id === id)
    }

    function spoiler(children: InlineNode[], key: string): VNodeChild {
      const open = revealed.value.has(key)
      return h('span', {
        class: ['rui-spoiler rounded px-0.5', open ? 'rui-spoiler-open' : 'cursor-pointer'],
        role: open ? undefined : 'button',
        tabindex: open ? undefined : 0,
        'aria-label': open ? undefined : props.spoilerLabel ?? t('rui.discord.spoiler'),
        onClick: () => { revealed.value = new Set([...revealed.value, key]) },
        onKeydown: (event: KeyboardEvent) => {
          if (open || (event.key !== 'Enter' && event.key !== ' ')) return
          event.preventDefault()
          revealed.value = new Set([...revealed.value, key])
        },
      }, h('span', {class: open ? '' : 'invisible', 'aria-hidden': open ? undefined : 'true'}, renderInline(children, key)))
    }

    function link(url: string, children: string | VNodeChild[]): VNodeChild {
      return h('a', {href: url, target: '_blank', rel: 'external noopener noreferrer', class: 'text-(--link) hover:underline'}, children)
    }

    function renderNode(node: InlineNode, key: string): VNodeChild {
      switch (node.kind) {
        case 'text': return node.text
        case 'break': return h('br')
        case 'bold': return h('strong', renderInline(node.children, key))
        case 'italic': return h('em', renderInline(node.children, key))
        case 'underline': return h('u', renderInline(node.children, key))
        case 'strike': return h('s', renderInline(node.children, key))
        case 'spoiler': return spoiler(node.children, key)
        case 'code': return h('code', {class: 'rounded bg-(--bg-accent) px-1 py-0.5 font-mono text-[0.85em]'}, node.text)
        case 'link': return props.links ? link(node.url, renderInline(node.children, key)) : h('span', renderInline(node.children, key))
        case 'url': return props.links ? link(node.url, node.url) : node.url
        case 'user': return h(UserMention, {id: node.id, user: lookup(props.mentions.users, node.id)})
        case 'role': return h(RoleMention, {id: node.id, role: lookup(props.mentions.roles, node.id)})
        case 'channel': return h(ChannelMention, {id: node.id, channel: lookup(props.mentions.channels, node.id)})
        case 'everyone': return h(MentionChip, () => '@everyone')
        case 'here': return h(MentionChip, () => '@here')
        case 'emoji': return h('img', {
          src: customEmojiUrl(node),
          alt: `:${node.name}:`,
          title: `:${node.name}:`,
          class: 'inline-block h-[1.375em] w-[1.375em] object-contain align-bottom',
          loading: 'lazy',
        })
        case 'timestamp': return h('time', {
          class: 'rounded bg-(--bg-accent) px-0.5',
          datetime: isoOf(node.seconds),
        }, hydrated.value ? formatTimestamp(node.seconds, node.style, locale.value, moment.value) : '')
      }
    }

    function renderInline(nodes: InlineNode[], key: string): VNodeChild[] {
      return nodes.map((node, index) => renderNode(node, `${key}.${index}`))
    }

    function renderBlock(block: BlockNode, key: string): VNodeChild {
      switch (block.kind) {
        case 'paragraph': return h('div', renderInline(block.children, key))
        case 'blank': return h('div', {class: 'h-[1.375em]', 'aria-hidden': 'true'})
        case 'heading': return h(`h${block.level}`, {
          class: ['my-2 font-bold leading-tight', {1: 'text-2xl', 2: 'text-xl', 3: 'text-base'}[block.level]],
        }, renderInline(block.children, key))
        case 'subtext': return h('div', {class: 'text-xs text-(--text-muted)'}, renderInline(block.children, key))
        case 'quote': return h('blockquote', {class: 'border-l-4 border-(--border) pl-3'}, renderBlocks(block.children, key))
        case 'codeblock': return h('pre', {
          class: 'my-1 overflow-x-auto rounded border border-(--border) bg-(--bg-accent) p-2 font-mono text-[0.85em]',
          'data-language': block.language ?? undefined,
        }, h('code', block.text))
        case 'list': return h(block.ordered ? 'ol' : 'ul', {
          class: ['ml-6', block.ordered ? 'list-decimal' : 'list-disc'],
          start: block.ordered && block.start !== 1 ? block.start : undefined,
        }, block.items.map((item, index) => h('li', renderBlocks(item, `${key}.${index}`))))
      }
    }

    function renderBlocks(nodes: BlockNode[], key: string): VNodeChild[] {
      return nodes.map((block, index) => renderBlock(block, `${key}.${index}`))
    }

    /** A block's text as runs of inline text, for the inline mode. */
    function flatten(block: BlockNode, key: string): VNodeChild[] {
      switch (block.kind) {
        case 'blank': return []
        case 'codeblock': return [renderNode({kind: 'code', text: block.text}, key)]
        case 'quote': return block.children.flatMap((child, index) => flatten(child, `${key}.${index}`))
        case 'list': return block.items.flatMap((item, index) => [index ? ' ' : '', ...item.flatMap((child, at) => flatten(child, `${key}.${index}.${at}`))])
        default: return renderInline(block.children, key)
      }
    }

    return () => props.inline
      ? h('span', {class: 'rui-discord-markdown'}, blocks.value.flatMap((block, index) => [index ? ' ' : '', ...flatten(block, String(index))]))
      : h('div', {class: 'rui-discord-markdown break-words leading-[1.375]'}, renderBlocks(blocks.value, 'b'))
  },
})
</script>

<style scoped>
.rui-spoiler {
  background-color: color-mix(in srgb, var(--text) 85%, transparent);
}

.rui-spoiler-open {
  background-color: color-mix(in srgb, var(--text) 12%, transparent);
}
</style>
