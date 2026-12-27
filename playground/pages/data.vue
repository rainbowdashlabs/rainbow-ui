<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
import {ColumnTypes, type TableColumn} from '../../src'
interface Tag {
  id: number
  name: string
  uses: number
  created: string
  global: boolean
}

const {t} = useI18n()

const TAGS: Tag[] = Array.from({length: 42}, (_, index) => ({
  id: index + 1,
  name: `tag-${String(index + 1).padStart(2, '0')}`,
  uses: (index * 37) % 101,
  created: new Date(2026, index % 12, (index % 27) + 1).toISOString().slice(0, 10),
  global: index % 3 === 0,
}))

const columns = computed<TableColumn<Tag>[]>(() => [
  {key: 'name', label: t('playground.data.name'), type: ColumnTypes.TEXT, value: tag => tag.name, pinned: true},
  {key: 'uses', label: t('playground.data.uses'), type: ColumnTypes.NUMBER, value: tag => tag.uses},
  {key: 'created', label: t('playground.data.created'), type: ColumnTypes.DATE, value: tag => tag.created},
  {key: 'global', label: t('playground.data.global'), type: ColumnTypes.BOOLEAN, value: tag => tag.global},
])

const table = useDataTable<Tag>({id: 'playground-tags', rows: TAGS.slice(0, 12), columns, rowKey: tag => tag.id, sort: {key: 'name'}})

const paged = usePagedList<Tag>({
  pageSize: 8,
  fetch: (page, size) => Promise.resolve({items: TAGS.slice((page - 1) * size, page * size), total: TAGS.length}),
})
onMounted(() => paged.load())

const tab = ref('first')
const tabs = computed(() => [
  {key: 'first', label: t('playground.data.tabFirst')},
  {key: 'second', label: t('playground.data.tabSecond')},
])

const steps = computed(() => [{label: t('playground.data.stepOne')}, {label: t('playground.data.stepTwo')}, {label: t('playground.data.stepThree')}])
const step = ref(1)

const markdown = computed(() => t('playground.data.markdown'))
const patch = `--- a/tag.md
+++ b/tag.md
@@ -1,3 +1,3 @@
 # Krile
-Old line
+New line
 Unchanged`
</script>

<template>
  <PageHeader>{{ t('playground.pages.data') }}</PageHeader>

  <PlaygroundSection :title="t('playground.groups.tables')">
    <RecordTable :table="table"/>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.paging')">
    <ul class="space-y-1">
      <li v-for="tag in paged.items.value" :key="tag.id">
        <RowLink :to="`/data#${tag.name}`">{{ tag.name }}</RowLink>
      </li>
    </ul>
    <Pagination v-model="paged.pageModel.value" :page-count="paged.pageCount.value" :total="paged.total.value" :page-size="paged.pageSize" :disabled="paged.loading.value"/>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.navigation')">
    <TabBar v-model="tab" :tabs="tabs"/>
    <p>
      <AppLink href="/theme" :icon="['fas', 'circle-half-stroke']">{{ t('playground.pages.theme') }}</AppLink>
      ·
      <AppLink href="https://github.com/rainbowdashlabs/rainbow-ui" external>GitHub</AppLink>
    </p>
    <StepProgressBar v-model:current-step="step" :steps="steps"/>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.display')">
    <ProseContent :markdown="markdown"/>
    <CodeSnippet block copyable>npm run verify</CodeSnippet>
    <p><KeyBadge>Ctrl</KeyBadge> + <KeyBadge>K</KeyBadge> <ColorDot color="#e11d48"/></p>
    <DiffView :patch="patch"/>
  </PlaygroundSection>
</template>
