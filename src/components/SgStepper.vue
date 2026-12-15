<script setup lang="ts">
// Accessible multi-step progress indicator. The container is a labelled <nav> wrapping an ordered list.
// Steps are indicative by default; in `clickable` mode each step is a <button> with a roving tabindex,
// arrow-key navigation wrapping across enabled steps and Enter/Space activation. Disabled steps are skipped.
import { computed, ref, watch } from 'vue'
import { Check, TriangleAlert } from 'lucide-vue-next'
import { useLabels } from '../labels'
import type { StepperItem, StepperOrientation } from '../types'

const props = withDefaults(
  defineProps<{
    items: StepperItem[]
    /** Id of the current step (`v-model`). */
    modelValue: string
    orientation?: StepperOrientation
    /** Makes every non-disabled step activatable with pointer and keyboard. */
    clickable?: boolean
    ariaLabel?: string
  }>(),
  { orientation: 'horizontal', clickable: false },
)

const emit = defineEmits<{
  'update:modelValue': [id: string]
  select: [item: StepperItem]
}>()

const labels = useLabels()
const ariaLabelText = computed(() => props.ariaLabel ?? labels.stepper)

type StepState = 'completed' | 'current' | 'upcoming'

const rootEl = ref<HTMLElement | null>(null)
const tabStopId = ref<string | null>(null)

const currentIndex = computed(() => props.items.findIndex((item) => item.id === props.modelValue))

const fallbackTabStopId = computed<string | null>(() => {
  const current = props.items[currentIndex.value]
  if (current && !current.disabled) return current.id
  return props.items.find((item) => !item.disabled)?.id ?? null
})

const effectiveTabStopId = computed<string | null>(() => {
  const candidate = tabStopId.value
  if (candidate) {
    const item = props.items.find((entry) => entry.id === candidate)
    if (item && !item.disabled) return candidate
  }
  return fallbackTabStopId.value
})

watch(
  () => props.modelValue,
  () => {
    tabStopId.value = null
  },
)

// Keep the roving tab stop on the focused step when the parent re-renders `items`;
// only drop it if that step disappeared or became disabled.
watch(
  () => props.items,
  (nextItems) => {
    if (!tabStopId.value) return
    const candidate = nextItems.find((item) => item.id === tabStopId.value)
    if (!candidate || candidate.disabled) tabStopId.value = null
  },
)

function stateFor(index: number): StepState {
  if (currentIndex.value < 0) return 'upcoming'
  if (index < currentIndex.value) return 'completed'
  if (index === currentIndex.value) return 'current'
  return 'upcoming'
}

function statusText(index: number, item: StepperItem): string {
  if (item.error) return labels.stepError
  return stateFor(index) === 'completed' ? labels.stepCompleted : ''
}

function enabledIndices(): number[] {
  const result: number[] = []
  props.items.forEach((item, index) => {
    if (!item.disabled) result.push(index)
  })
  return result
}

function focusStep(index: number) {
  const item = props.items[index]
  if (!item || item.disabled) return
  tabStopId.value = item.id
  const buttons = rootEl.value?.querySelectorAll<HTMLButtonElement>('.sg-stepper-button')
  buttons?.[index]?.focus()
}

function moveFocus(fromIndex: number, delta: number) {
  const targets = enabledIndices()
  if (!targets.length) return
  const position = targets.indexOf(fromIndex)
  const nextPosition =
    position < 0
      ? delta > 0
        ? 0
        : targets.length - 1
      : (position + delta + targets.length) % targets.length
  focusStep(targets[nextPosition]!)
}

function focusEdge(edge: 'first' | 'last') {
  const targets = enabledIndices()
  if (!targets.length) return
  focusStep(edge === 'first' ? targets[0]! : targets[targets.length - 1]!)
}

function activate(item: StepperItem) {
  if (!props.clickable || item.disabled) return
  tabStopId.value = item.id
  emit('update:modelValue', item.id)
  emit('select', item)
}

function onKeydown(event: KeyboardEvent, index: number, item: StepperItem) {
  if (!props.clickable) return
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      event.preventDefault()
      moveFocus(index, 1)
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      event.preventDefault()
      moveFocus(index, -1)
      break
    case 'Home':
      event.preventDefault()
      focusEdge('first')
      break
    case 'End':
      event.preventDefault()
      focusEdge('last')
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      activate(item)
      break
  }
}
</script>

<template>
  <nav ref="rootEl" class="sg-stepper" :aria-label="ariaLabelText" :data-orientation="orientation">
    <ol class="sg-stepper-list">
      <li
        v-for="(item, index) in items"
        :key="item.id"
        class="sg-stepper-item"
        :data-step-id="item.id"
        :data-state="stateFor(index)"
        :data-error="item.error ? 'true' : undefined"
        :data-disabled="item.disabled ? 'true' : undefined"
      >
        <component
          :is="clickable ? 'button' : 'div'"
          class="sg-stepper-trigger"
          :class="{ 'sg-stepper-button': clickable }"
          :type="clickable ? 'button' : undefined"
          :tabindex="
            clickable ? (item.id === effectiveTabStopId && !item.disabled ? 0 : -1) : undefined
          "
          :aria-disabled="clickable && item.disabled ? 'true' : undefined"
          :aria-current="stateFor(index) === 'current' ? 'step' : undefined"
          @click="activate(item)"
          @keydown="onKeydown($event, index, item)"
        >
          <span class="sg-stepper-marker" aria-hidden="true">
            <TriangleAlert v-if="item.error" :size="16" :stroke-width="1.8" />
            <Check v-else-if="stateFor(index) === 'completed'" :size="16" :stroke-width="2" />
            <span v-else class="sg-stepper-number sg-numeric">{{ index + 1 }}</span>
          </span>
          <span class="sg-stepper-body">
            <span class="sg-stepper-label-row">
              <span class="sg-stepper-label">{{ item.label }}</span>
              <span v-if="item.optional" class="sg-stepper-optional">
                {{ labels.stepOptional }}
              </span>
            </span>
            <span v-if="item.description" class="sg-stepper-description">
              {{ item.description }}
            </span>
            <span v-if="statusText(index, item)" class="sg-visually-hidden">
              {{ statusText(index, item) }}
            </span>
          </span>
        </component>
        <span v-if="index < items.length - 1" class="sg-stepper-connector" aria-hidden="true" />
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.sg-stepper {
  --sg-stepper-marker: var(--sg-chip-size);
  min-width: 0;
  color: var(--ink);
}

.sg-stepper-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s3) var(--s2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.sg-stepper-item {
  display: flex;
  flex: 1 1 11rem;
  align-items: flex-start;
  gap: var(--s2);
  min-width: 0;
}

.sg-stepper-trigger {
  display: flex;
  align-items: flex-start;
  gap: var(--s2);
  min-width: 0;
  margin: 0;
  padding: var(--s1) var(--s2);
  border: 0;
  border-radius: var(--r-control);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.sg-stepper-button {
  cursor: pointer;
}

.sg-stepper-button:not([aria-disabled='true']):hover {
  background: var(--chip);
}

.sg-stepper-button[aria-disabled='true'] {
  cursor: not-allowed;
}

.sg-stepper-marker {
  display: inline-grid;
  flex: none;
  place-items: center;
  box-sizing: border-box;
  width: var(--sg-stepper-marker);
  height: var(--sg-stepper-marker);
  border: 2px solid var(--sg-control-border);
  border-radius: var(--r-pill);
  background: var(--sg-solid);
  color: var(--ink-2);
  font-size: var(--t-xs);
  font-weight: var(--w-semibold);
  line-height: 1;
  transition:
    background var(--m-fast) var(--ease),
    border-color var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.sg-stepper-number {
  font-variant-numeric: tabular-nums;
}

.sg-stepper-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.sg-stepper-label-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--s1) var(--s2);
  min-width: 0;
}

.sg-stepper-label {
  font-size: var(--t-m);
  font-weight: var(--w-label);
  line-height: var(--lh-ui);
  overflow-wrap: anywhere;
}

.sg-stepper-optional {
  color: var(--ink-3);
  font-size: var(--t-xs);
  line-height: var(--lh-ui);
}

.sg-stepper-description {
  color: var(--ink-2);
  font-size: var(--t-s);
  line-height: var(--lh-ui);
  overflow-wrap: anywhere;
}

.sg-stepper-connector {
  flex: 1 1 var(--s4);
  min-width: var(--s3);
  height: 2px;
  margin-top: calc(var(--s1) + var(--sg-stepper-marker) / 2 - 1px);
  border-radius: var(--r-pill);
  background: var(--sg-control-border);
  transition: background var(--m-fast) var(--ease);
}

.sg-stepper-item[data-state='current'] .sg-stepper-marker {
  border-color: var(--ink);
  background: var(--ink);
  color: var(--on-ink);
}

.sg-stepper-item[data-state='current'] .sg-stepper-label {
  font-weight: var(--w-semibold);
}

.sg-stepper-item[data-state='completed'] .sg-stepper-marker {
  border-color: var(--success);
  background: var(--success-wash);
  color: var(--success);
}

.sg-stepper-item[data-state='completed'] .sg-stepper-connector {
  background: var(--success);
}

.sg-stepper-item[data-error='true'] .sg-stepper-marker {
  border-color: var(--fault);
  background: var(--fault-wash);
  color: var(--fault);
}

.sg-stepper-item[data-error='true'] .sg-stepper-connector {
  background: var(--fault);
}

.sg-stepper-item[data-disabled='true'] .sg-stepper-marker {
  border-color: var(--sg-control-border);
  background: var(--sg-well);
  color: var(--ink-disabled);
}

.sg-stepper-item[data-disabled='true'] .sg-stepper-label,
.sg-stepper-item[data-disabled='true'] .sg-stepper-description,
.sg-stepper-item[data-disabled='true'] .sg-stepper-optional {
  color: var(--ink-disabled);
}

/* Vertical layout: explicit orientation prop, or narrow viewports below 640 px. */
.sg-stepper[data-orientation='vertical'] .sg-stepper-list {
  flex-direction: column;
  gap: 0;
}

.sg-stepper[data-orientation='vertical'] .sg-stepper-item {
  flex: none;
  flex-direction: column;
  align-items: flex-start;
  gap: 0;
}

.sg-stepper[data-orientation='vertical'] .sg-stepper-connector {
  flex: none;
  width: 2px;
  min-width: 0;
  height: var(--s4);
  margin-block: calc(-1 * var(--s1)) var(--s1);
  margin-inline: calc(var(--s2) + var(--sg-stepper-marker) / 2 - 1px) 0;
}

@media (max-width: 640px) {
  .sg-stepper-list {
    flex-direction: column;
    gap: 0;
  }

  .sg-stepper-item {
    flex: none;
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
  }

  .sg-stepper-connector {
    flex: none;
    width: 2px;
    min-width: 0;
    height: var(--s4);
    margin-block: calc(-1 * var(--s1)) var(--s1);
    margin-inline: calc(var(--s2) + var(--sg-stepper-marker) / 2 - 1px) 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sg-stepper-trigger,
  .sg-stepper-marker,
  .sg-stepper-connector {
    transition: none;
  }
}

@media (forced-colors: active) {
  .sg-stepper-marker {
    border-color: CanvasText;
  }

  .sg-stepper-item[data-state='current'] .sg-stepper-marker {
    border-color: Highlight;
    background: Highlight;
    color: HighlightText;
  }

  .sg-stepper-connector {
    background: CanvasText;
  }
}
</style>
