<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script lang="ts" setup>
const {t} = useI18n()

const modalOpen = ref(false)
const panelOpen = ref(false)
const deleteOpen = ref(false)
const sectionOpen = ref(true)
const saving = ref(false)
const saved = ref(false)
const progress = ref(40)

const sampleFailure = computed(() => describeFailure({response: {status: 500, data: {code: 'X-001'}}}, t))

async function save() {
  saving.value = true
  saved.value = false
  await new Promise(resolve => setTimeout(resolve, 800))
  saving.value = false
  saved.value = true
}
</script>

<template>
  <PageHeader>{{ t('playground.pages.foundations') }}</PageHeader>

  <PlaygroundSection :title="t('playground.groups.typography')">
    <SubHeader>{{ t('playground.sample.subHeader') }}</SubHeader>
    <SectionLabel>{{ t('playground.sample.label') }}</SectionLabel>
    <FieldLabel>{{ t('playground.sample.field') }}</FieldLabel>
    <FieldHint>{{ t('playground.sample.hint') }}</FieldHint>
    <MutedText>{{ t('playground.sample.muted') }}</MutedText>
    <p>{{ t('playground.sample.field') }} <HintIcon :text="t('playground.sample.hint')"/></p>
    <StatValue color="success">42</StatValue>
    <EmptyHint>{{ t('playground.sample.empty') }}</EmptyHint>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.buttons')">
    <ButtonRow>
      <PrimaryButton :icon="['fas', 'check']">{{ t('playground.sample.primary') }}</PrimaryButton>
      <SecondaryButton>{{ t('playground.sample.secondary') }}</SecondaryButton>
      <SuccessButton>{{ t('playground.sample.success') }}</SuccessButton>
      <ErrorButton>{{ t('playground.sample.error') }}</ErrorButton>
      <InfoButton>{{ t('playground.sample.info') }}</InfoButton>
      <LinkButton>{{ t('playground.sample.link') }}</LinkButton>
      <ChipButton>{{ t('playground.sample.chip') }}</ChipButton>
    </ButtonRow>
    <ButtonRow>
      <EditButton/>
      <DeleteButton @click="deleteOpen = true"/>
      <DownloadButton/>
      <UploadButton/>
      <ConfirmButton/>
      <MutedIconButton :icon="['fas', 'user']" :label="t('playground.sample.user')"/>
      <ActionsMenu :label="t('rui.common.actions')">
        <DropdownMenuItem :icon="['fas', 'pen']">{{ t('rui.common.edit') }}</DropdownMenuItem>
        <DropdownMenuItem :icon="['fas', 'trash']" destructive>{{ t('rui.common.delete') }}</DropdownMenuItem>
      </ActionsMenu>
      <SaveButton :action="save"/>
      <SaveStatus :saved="saved" :saving="saving"/>
    </ButtonRow>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.badges')">
    <div class="flex flex-wrap items-center gap-2">
      <PrimaryBadge>{{ t('playground.sample.primary') }}</PrimaryBadge>
      <SecondaryBadge>{{ t('playground.sample.secondary') }}</SecondaryBadge>
      <SuccessBadge>{{ t('playground.sample.success') }}</SuccessBadge>
      <ErrorBadge>{{ t('playground.sample.error') }}</ErrorBadge>
      <InfoBadge>{{ t('playground.sample.info') }}</InfoBadge>
      <PillBadge>{{ t('playground.sample.chip') }}</PillBadge>
      <CountBadge :count="7"/>
      <ColorBadge color="#7b2cbf">{{ t('playground.sample.colour') }}</ColorBadge>
    </div>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.containers')">
    <PrimaryContainer>{{ t('playground.sample.primary') }}</PrimaryContainer>
    <NeutralContainer>{{ t('playground.sample.muted') }}</NeutralContainer>
    <FormSection v-model:open="sectionOpen" :title="t('playground.sample.section')" :summary="t('playground.sample.hint')">
      <p>{{ t('playground.intro') }}</p>
    </FormSection>
  </PlaygroundSection>

  <PlaygroundSection :title="t('playground.groups.feedback')">
    <Alert variant="info">{{ t('playground.sample.info') }}</Alert>
    <Alert variant="success">{{ t('playground.sample.success') }}</Alert>
    <FailureAlert :failure="sampleFailure"/>
    <ProgressBar :label="t('playground.sample.progress')" :value="progress"/>
    <Spinner size="sm"/>
    <EmptyState :message="t('playground.sample.empty')"/>
    <ButtonRow>
      <SecondaryButton @click="modalOpen = true">{{ t('playground.sample.modal') }}</SecondaryButton>
      <SecondaryButton @click="panelOpen = true">{{ t('playground.sample.panel') }}</SecondaryButton>
      <SecondaryButton @click="showToast(t('playground.sample.toast'), 'success')">{{ t('playground.sample.toastButton') }}</SecondaryButton>
      <Popover :label="t('playground.sample.popover')">
        <template #trigger="{toggle, triggerAttrs}">
          <SecondaryButton v-bind="triggerAttrs" @click="toggle">{{ t('playground.sample.popover') }}</SecondaryButton>
        </template>
        <p class="p-3">{{ t('playground.intro') }}</p>
      </Popover>
    </ButtonRow>
    <Modal v-model="modalOpen">
      <ModalBody>
        <SubHeader>{{ t('playground.sample.modal') }}</SubHeader>
        <p>{{ t('playground.intro') }}</p>
      </ModalBody>
    </Modal>
    <SidePanel v-model="panelOpen">
      <div class="p-4">{{ t('playground.intro') }}</div>
    </SidePanel>
    <ConfirmDeleteModal v-model="deleteOpen" :message="t('playground.sample.deleteQuestion')" @confirm="deleteOpen = false"/>
  </PlaygroundSection>
</template>
