<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
const {t} = useI18n()

const name = ref('')
const email = ref('')
const password = ref('')
const search = ref('')
const note = ref('')
const count = ref<number>(3)
const price = ref<number>(4.5)
const volume = ref(40)
const pieces = ref(1)
const enabled = ref(true)
const compact = ref(false)
const agreed = ref(false)
const size = ref('small')
const radio = ref('apple')
const nativeFruit = ref('apple')
const fruit = ref('')
const fruits = ref<string[]>([])
const searchedFruit = ref('')
const days = ref<string[]>(['monday'])
const icon = ref('sun')
const date = ref('')
const time = ref('')
const shortTime = ref('')
const moment = ref('')
const start = ref('')
const end = ref('')
const colour = ref('#6b7280')
const pickedColour = ref('#e11d48')
const chosenFile = ref('')
const order = ref(['apple', 'pear', 'plum'])
const tags = ref<string[]>(['krile'])
const mode = ref<string | null>('simple')
const renaming = ref(false)
const newName = ref('')

const fruitOptions = computed(() => ['apple', 'pear', 'plum'].map(value => ({value, label: t(`playground.inputs.${value}`)})))
const dayOptions = computed(() => ['monday', 'tuesday', 'wednesday'].map(value => ({value, label: t(`playground.inputs.${value}`)})))
const iconOptions = computed(() => [
  {value: 'sun', label: t('playground.inputs.sun'), icon: ['fas', 'sun']},
  {value: 'moon', label: t('playground.inputs.moon'), icon: ['fas', 'moon']},
])
const modeOptions = computed(() => [
  {value: 'simple', label: t('playground.inputs.simple'), hint: t('playground.inputs.simpleHint')},
  {value: 'expert', label: t('playground.inputs.expert'), hint: t('playground.inputs.expertHint')},
])

function reorder(from: number, to: number) {
  const next = [...order.value]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved!)
  order.value = next
}

function rename() {
  name.value = newName.value
  renaming.value = false
}
</script>

<template>
  <PageHeader>{{ t('playground.pages.inputs') }}</PageHeader>

  <PlaygroundSection :title="t('playground.groups.text')">
    <LabelledField :label="t('playground.inputs.name')"><TextInput v-model="name"/></LabelledField>
    <LabelledField :label="t('playground.inputs.email')"><EmailInput v-model="email"/></LabelledField>
    <LabelledField :label="t('playground.inputs.password')"><PasswordInput v-model="password"/></LabelledField>
    <LabelledField :label="t('playground.inputs.search')"><SearchInput v-model="search"/></LabelledField>
    <LabelledField :label="t('playground.inputs.note')"><TextAreaInput v-model="note"/></LabelledField>
    <SecondaryButton @click="renaming = true">{{ t('playground.inputs.rename') }}</SecondaryButton>
    <SingleFieldModal
      v-model:show="renaming"
      v-model:value="newName"
      :title="t('playground.inputs.renameTitle')"
      :placeholder="t('playground.inputs.name')"
      :confirm-label="t('playground.inputs.rename')"
      @confirm="rename"
    />
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.number')">
    <LabelledField :label="t('playground.inputs.count')" :error="Number.isNaN(count) ? t('playground.inputs.error') : undefined">
      <NumberInput v-model="count"/>
    </LabelledField>
    <LabelledField :label="t('playground.inputs.decimal')"><DecimalInput v-model="price"/></LabelledField>
    <LabelledField :label="t('playground.inputs.volume')"><SliderInput v-model="volume" show-input/></LabelledField>
    <QuantityStepper v-model="pieces" :label="t('playground.inputs.stepper')" :min="0" :max="9"/>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.toggles')">
    <ToggleSetting v-model="enabled" :label="t('playground.inputs.enabled')"/>
    <CompactToggle v-model="compact"/>
    <label class="flex items-center gap-2"><CheckboxInput v-model="agreed"/>{{ t('playground.inputs.agree') }}</label>
    <ToggleSwitch
      v-model="size"
      option-a="small"
      option-b="large"
      :label-a="t('playground.inputs.small')"
      :label-b="t('playground.inputs.large')"
    />
    <div class="flex gap-4">
      <label v-for="option in fruitOptions" :key="option.value" class="flex items-center gap-2">
        <RadioInput v-model="radio" :value="option.value"/>{{ option.label }}
      </label>
    </div>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.selects')">
    <LabelledField :label="t('playground.inputs.fruit')">
      <SelectInput v-model="nativeFruit">
        <option v-for="option in fruitOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
      </SelectInput>
    </LabelledField>
    <LabelledField :label="t('playground.inputs.fruit')">
      <SingleSelectDropdown v-model="fruit" :options="fruitOptions" clearable searchable/>
    </LabelledField>
    <LabelledField :label="t('playground.inputs.days')">
      <MultiSelectDropdown v-model="days" :options="dayOptions"/>
    </LabelledField>
    <LabelledField :label="t('playground.inputs.fruit')">
      <SearchSelectInput v-model="searchedFruit" :options="fruitOptions"/>
    </LabelledField>
    <LabelledField :label="t('playground.inputs.fruit')">
      <MultiSelectInput v-model="fruits" :options="fruitOptions"/>
    </LabelledField>
    <LabelledField :label="t('playground.inputs.icon')">
      <IconSelectInput v-model="icon" :options="iconOptions"/>
    </LabelledField>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.dates')">
    <LabelledField :label="t('playground.inputs.date')"><DateInput v-model="date"/></LabelledField>
    <LabelledField :label="t('playground.inputs.time')"><TimeInput v-model="time"/></LabelledField>
    <LabelledField :label="t('playground.inputs.shortTime')"><TimeShortInput v-model="shortTime"/></LabelledField>
    <LabelledField :label="t('playground.inputs.moment')"><DateTimeInput v-model="moment" :label="t('playground.inputs.moment')"/></LabelledField>
    <DateTimeRangeInput
      v-model:start="start"
      v-model:end="end"
      :start-label="t('playground.inputs.start')"
      :end-label="t('playground.inputs.end')"
    />
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.more')">
    <LabelledField :label="t('playground.inputs.colour')"><ColorInput v-model="colour"/></LabelledField>
    <LabelledField :label="t('playground.inputs.colour')"><ColorPickerInput v-model="pickedColour"/></LabelledField>
    <LabelledField :label="t('playground.inputs.file')">
      <FileInput @select="file => chosenFile = file.name"/>
    </LabelledField>
    <MutedText v-if="chosenFile">{{ chosenFile }}</MutedText>
    <LabelledField :label="t('playground.inputs.order')">
      <DragList :items="order" :key-fn="item => item" @reorder="reorder">
        <template #default="{item}">{{ t(`playground.inputs.${item}`) }}</template>
      </DragList>
    </LabelledField>
    <LabelledField :label="t('playground.inputs.tags')"><TagPicker v-model="tags" :suggestions="['krile', 'tag', 'alias']"/></LabelledField>
    <ChoiceCards v-model="mode" :options="modeOptions" :label="t('playground.inputs.mode')"/>
  </PlaygroundSection>
</template>
