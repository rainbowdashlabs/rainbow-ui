<!--
  -     SPDX-License-Identifier: AGPL-3.0-only
  -
  -     Copyright (C) RainbowDashLabs and Contributor
  -->
<script setup lang="ts">
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import Alert from './Alert.vue'
import SecondaryButton from '../button/SecondaryButton.vue'
import {currentProblemReporter, type Failure, type ProblemReport} from '../../util/failure'

/**
 * Something that went wrong, shown in a way the reader can act on.
 *
 * <p>Three parts: what happened, what to do about it, and, where it looks like a fault in the app
 * rather than something the reader can put right, the offer to report it. The offer only shows where
 * the app handles reports, through `onReport` or {@link setProblemReporter}.
 *
 * <p>Takes either a described {@link Failure} or a bare message. Where only a message is given, a report
 * is offered exactly when that message is the generic one: a screen that could show nothing better than
 * "that did not work" is itself evidence that something unexpected happened, whereas a screen quoting the
 * server's own sentence about a mistyped field has already shown the reader what to do, and inviting a bug
 * report there only buries the real ones.
 */
const props = withDefaults(defineProps<{
  /** The failure, where the caller has one described. */
  failure?: Failure | null
  /** A message, for a caller that only has one. */
  message?: string
  /** Set where the message is something the reader mistyped, so no report is offered. */
  expected?: boolean
  /** Overrides the judgement above, for a caller that knows which of the two this is. */
  reportable?: boolean
  /** Receives a report the reader files; without it the app-wide reporter does, and without either no report is offered. */
  onReport?: (problem: ProblemReport) => void
}>(), {reportable: undefined})

const {t} = useI18n()

const shown = computed(() => props.failure?.message ?? props.message ?? '')

const guidance = computed(() => props.failure?.guidance)

const reporter = computed(() => props.onReport ?? currentProblemReporter())

const reportable = computed(() => {
  if (props.expected || !reporter.value) return false
  if (props.reportable !== undefined) return props.reportable
  if (props.failure) return props.failure.reportable
  return shown.value !== '' && shown.value === t('rui.common.error')
})

/**
 * The name the backend gave this refusal, shown quietly and carried on the report.
 *
 * <p>A reader cannot act on it and is not asked to. It is there because a short code on a screen is
 * the one thing people do quote verbatim, and quoting it points whoever reads the report at the line
 * that threw instead of at the wording.
 */
const code = computed(() => props.failure?.code)

function report() {
  reporter.value?.({
    summary: shown.value,
    kind: props.failure?.kind,
    status: props.failure?.status,
    technical: props.failure?.technical,
    code: code.value,
  })
}
</script>

<template>
  <Alert v-if="shown" variant="error">
    <div class="space-y-2">
      <p class="break-words whitespace-pre-line">{{ shown }}</p>
      <p v-if="guidance" class="break-words opacity-90">{{ guidance }}</p>
      <p v-if="code" class="font-mono text-xs opacity-70 select-all" data-testid="failure-code">{{ code }}</p>
      <div v-if="reportable">
        <SecondaryButton :icon="['fas', 'bug']" data-testid="failure-report" @click="report">
          {{ t('rui.failure.report') }}
        </SecondaryButton>
      </div>
    </div>
  </Alert>
</template>
