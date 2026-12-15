<script setup lang="ts">
// Accessible multi-step progress indicator: a named navigation landmark wrapping an ordered list.
// Completed, current and upcoming states are derived from the position of `modelValue`; `error`,
// `optional` and `disabled` flags refine each step. Every state carries a non-colour cue (check or
// alert icon, order number) and an accessible text equivalent. In clickable mode steps are native
// buttons with a roving tabindex and arrow / Home / End keyboard navigation that skips disabled
// steps; otherwise the stepper is purely informative and adds nothing to the tab order.
import { computed, nextTick, ref, watch } from 'vue'
import { Check, TriangleAlert } from 'lucide-vue-next'
import { useLabels } from '../labels'
import type { StepperItem, StepperOrientation } from '../types'

const props = withDefaults(
  defineProps<{
    /** Ordered steps to display. */
    items: StepperItem[]
    /** Id of the current step (`v-model`). */
    modelValue: string
    /** Layout direction; horizontal stacks vertically below 640 px. */
    orientation?: StepperOrientation
    /** Render steps as buttons with roving tabindex and keyboard navigation. */
    clickable?: boolean
    /** Accessible name of the navigation landmark; defaults to the localized label. */
    ariaLabel?: string
  }>(),
  {
    orientation: 'horizontal',
    clickable: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [id: string]
  select: [item: StepperItem]
}>()

const labels = useLabels()
const ariaLabelText = computed(() => props.ariaLabel ?? labels.stepper)

type StepState = 'completed' | 'current' | 'upcoming'

const currentIndex = computed(() => props.items.findIndex((item) => item.id === props.modelValue))

function stateOf(index: number): StepState {
  if (index === currentIndex.value) return 'current'
  if (currentIndex.value >= 0 && index < currentIndex.value) return 'completed'
  return 'upcoming'
}

const enabledIndexes = computed(() =>
  props.items.map((_, index) => index).filter((index) => !props.items[index]?.disabled),
)

const preferredRovingIndex = computed(() => {
  const current = currentIndex.value
  if (current >= 0 && !props.items[current]?.disabled) return current
  return enabledIndexes.value[0] ?? -1
})

const focusedIndex = ref(-1)
const navRef = ref<HTMLElement | null>(null)

const itemsKey = computed(() =>
  props.items.map((item) => `${item.id}${item.disabled ? '!' : ''}`).join('|'),
)

watch(
  () => [props.modelValue, props.clickable, itemsKey.value] as const,
  () => {
    focusedIndex.value = preferredRovingIndex.value
  },
  { immediate: true },
)

function tabindexOf(index: number): number | undefined {
  if (!props.clickable) return undefined
  return index === focusedIndex.value ? 0 : -1
}

async function focusStep(index: number) {
  focusedIndex.value = index
  await nextTick()
  navRef.value?.querySelectorAll<HTMLElement>('.sg-step-control')[index]?.focus()
}

function moveFocus(delta: number, fromIndex: number) {
  const enabled = enabledIndexes.value
  if (!enabled.length) return
  const position = enabled.indexOf(fromIndex)
  const nextPosition =
    position < 0
      ? delta > 0
        ? 0
        : enabled.length - 1
      : (position + delta + enabled.length) % enabled.length
  void focusStep(enabled[nextPosition]!)
}

function focusEdge(last: boolean) {
  const enabled = enabledIndexes.value
  if (!enabled.length) return
  void focusStep(last ? enabled[enabled.length - 1]! : enabled[0]!)
}

function activate(item: StepperItem) {
  if (!props.clickable || item.disabled) return
  emit('update:modelValue', item.id)
  emit('select', item)
}

function onFocus(index: number) {
  if (props.clickable) focusedIndex.value = index
}

function onKeydown(event: KeyboardEvent, index: number, item: StepperItem) {
  if (!props.clickable) return
  if (event.altKey || event.ctrlKey || event.metaKey) return
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      event.preventDefault()
      moveFocus(1, index)
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      event.preventDefault()
      moveFocus(-1, index)
      break
    case 'Home':
      event.preventDefault()
      focusEdge(false)
      break
    case 'End':
      event.preventDefault()
      focusEdge(true)
      break
    case 'Enter':
    case ' ':
    case 'Spacebar':
    case 'Space':
      event.preventDefault()
      activate(item)
      break
  }
}
</script>

<template>
  <nav
    ref="navRef"
    class="sg-stepper"
    :class="{
      'sg-stepper--vertical': orientation === 'vertical',
      'sg-stepper--clickable': clickable,
    }"
    :data-orientation="orientation"
    :aria-label="ariaLabelText"
  >
    <ol class="sg-steps">
      <li
        v-for="(item, index) in items"
        :key="item.id"
        class="sg-step"
        :class="[`is-${stateOf(index)}`, { 'is-error': item.error, 'is-disabled': item.disabled }]"
        :data-state="stateOf(index)"
        :data-error="item.error ? 'true' : undefined"
        :data-disabled="item.disabled ? 'true' : undefined"
      >
        <span v-if="index < items.length - 1" class="sg-step-connector" aria-hidden="true" />
        <component
          :is="clickable ? 'button' : 'div'"
          class="sg-step-control"
          :type="clickable ? 'button' : undefined"
          :disabled="clickable && item.disabled ? true : undefined"
          :aria-disabled="clickable && item.disabled ? 'true' : undefined"
          :aria-current="stateOf(index) === 'current' ? 'step' : undefined"
          :tabindex="tabindexOf(index)"
          @click="activate(item)"
          @focus="onFocus(index)"
          @keydown="onKeydown($event, index, item)"
        >
          <span class="sg-step-marker" aria-hidden="true">
            <TriangleAlert v-if="item.error" :size="15" :stroke-width="1.8" />
            <Check v-else-if="stateOf(index) === 'completed'" :size="15" :stroke-width="1.8" />
            <span v-else class="sg-step-number sg-numeric">{{ index + 1 }}</span>
          </span>
          <span class="sg-step-text">
            <span class="sg-step-label">{{ item.label }}</span>
            <span v-if="item.description" class="sg-step-description">
              {{ item.description }}
            </span>
            <span
              v-if="item.optional || item.error || stateOf(index) === 'completed'"
              class="sg-step-meta"
            >
              <span v-if="item.optional" class="sg-step-optional">
                {{ labels.stepOptional }}
              </span>
              <span v-if="item.error" class="sg-step-error">{{ labels.stepError }}</span>
              <span
                v-else-if="stateOf(index) === 'completed'"
                class="sg-step-completed sg-visually-hidden"
              >
                {{ labels.stepCompleted }}
              </span>
            </span>
          </span>
        </component>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.sg-stepper {
  --sg-step-marker: var(--sg-chip-size);
  min-width: 0;
  max-width: 100%;
  color: var(--ink);
}

.sg-steps {
  display: flex;
  align-items: flex-start;
  margin: 0;
  padding: 0;
  list-style: none;
}

.sg-step {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
}

.sg-step-connector {
  position: absolute;
  top: calc(var(--sg-step-marker) / 2 - 1px);
  right: var(--s2);
  left: calc(var(--sg-step-marker) + var(--s2));
  height: 2px;
  background: var(--sg-control-border);
  transition: background var(--m-fast) var(--ease);
}

.sg-step.is-completed .sg-step-connector {
  background: var(--now);
}

.sg-step-control {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--s2);
  width: 100%;
  min-width: 0;
  padding: 0 var(--s4) 0 0;
  border: 0;
  border-radius: var(--r-control);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  appearance: none;
}

.sg-step:last-child .sg-step-control {
  padding-right: 0;
}

.sg-stepper--clickable .sg-step-control:not(:disabled) {
  cursor: pointer;
}

.sg-stepper--clickable .sg-step-control:not(:disabled):hover .sg-step-label {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
}

.sg-step-control:disabled {
  cursor: not-allowed;
}

.sg-step-marker {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: var(--sg-step-marker);
  height: var(--sg-step-marker);
  border: 1px solid var(--sg-control-border);
  border-radius: var(--r-pill);
  background: var(--sg-solid);
  color: var(--ink-2);
  font-size: var(--t-s);
  font-weight: var(--w-semibold);
  line-height: 1;
  transition:
    background var(--m-fast) var(--ease),
    border-color var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease),
    box-shadow var(--m-fast) var(--ease);
}

.sg-stepper--clickable .sg-step-control:not(:disabled):hover .sg-step-marker {
  border-color: var(--sg-control-border-hover);
}

.sg-step.is-current .sg-step-marker {
  border-color: var(--ink);
  background: var(--ink);
  color: var(--on-ink);
  box-shadow: 0 0 0 3px var(--now-wash);
}

.sg-step.is-completed .sg-step-marker {
  border-color: var(--now);
  background: var(--now);
  color: var(--on-ink);
}

.sg-step.is-error .sg-step-marker {
  border-color: var(--fault);
  background: var(--fault);
  color: var(--on-ink);
}

.sg-step.is-current.is-error .sg-step-marker {
  box-shadow: 0 0 0 3px var(--fault-wash);
}

.sg-step.is-disabled .sg-step-marker {
  border-color: var(--rule);
  background: var(--sg-well);
  color: var(--ink-disabled);
}

.sg-step-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  min-width: 0;
}

.sg-step-label {
  color: var(--ink);
  font-size: var(--t-m);
  font-weight: var(--w-medium);
  line-height: var(--lh-ui);
  overflow-wrap: anywhere;
}

.sg-step.is-current .sg-step-label {
  font-weight: var(--w-semibold);
}

.sg-step.is-upcoming .sg-step-label {
  color: var(--ink-2);
  font-weight: var(--w-regular);
}

.sg-step.is-disabled .sg-step-label,
.sg-step.is-disabled .sg-step-description {
  color: var(--ink-disabled);
}

.sg-step-description {
  color: var(--ink-2);
  font-size: var(--t-s);
  line-height: var(--lh-read);
  overflow-wrap: anywhere;
}

.sg-step-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2);
  font-size: var(--t-xs);
  line-height: var(--lh-ui);
}

.sg-step-optional {
  color: var(--ink-3);
}

.sg-step-error {
  color: var(--fault);
  font-weight: var(--w-label);
}

.sg-step.is-disabled .sg-step-optional,
.sg-step.is-disabled .sg-step-error {
  color: var(--ink-disabled);
}

.sg-stepper--vertical .sg-steps {
  flex-direction: column;
}

.sg-stepper--vertical .sg-step {
  flex: none;
  padding-bottom: var(--s4);
}

.sg-stepper--vertical .sg-step:last-child {
  padding-bottom: 0;
}

.sg-stepper--vertical .sg-step-connector {
  top: calc(var(--sg-step-marker) + var(--s1));
  right: auto;
  bottom: var(--s1);
  left: calc(var(--sg-step-marker) / 2 - 1px);
  width: 2px;
  height: auto;
}

.sg-stepper--vertical .sg-step-control {
  flex-direction: row;
  gap: var(--s3);
  padding-right: 0;
}

.sg-stepper--vertical .sg-step-text {
  flex: 1;
  justify-content: center;
  min-height: var(--sg-step-marker);
}

@media (width <= 640px) {
  .sg-stepper .sg-steps {
    flex-direction: column;
  }

  .sg-stepper .sg-step {
    flex: none;
    padding-bottom: var(--s4);
  }

  .sg-stepper .sg-step:last-child {
    padding-bottom: 0;
  }

  .sg-stepper .sg-step-connector {
    top: calc(var(--sg-step-marker) + var(--s1));
    right: auto;
    bottom: var(--s1);
    left: calc(var(--sg-step-marker) / 2 - 1px);
    width: 2px;
    height: auto;
  }

  .sg-stepper .sg-step-control {
    flex-direction: row;
    gap: var(--s3);
    padding-right: 0;
  }

  .sg-stepper .sg-step-text {
    flex: 1;
    justify-content: center;
    min-height: var(--sg-step-marker);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sg-step-connector,
  .sg-step-marker {
    transition: none;
  }
}

@media (forced-colors: active) {
  .sg-step-marker {
    border-color: CanvasText;
  }
}
</style>
