<script setup lang="ts">
// Fact: a value's status is read in its shape (verified: roman; to verify: underline and sand dot; hypothesis:
// italic, ≈, dotted). Status and source are spoken as hidden text and shown in a tooltip (WCAG 1.4.13): opened
// on hover, focus or touch; hoverable (no gap between the value and the bubble); closed by Escape without moving
// focus; a click or Enter closes or reopens it; kept inside the viewport. It is a button: its accessible name is
// the value, then status and source. Status is required; "verified" without a source displays as "to verify".
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { displayedFactStatus, factStatusLabel } from '../facts'
import { useLabels } from '../labels'
import type { FactStatus } from '../types'

const props = withDefaults(
  defineProps<{
    value: string
    unit?: string
    status: FactStatus
    source?: string
    attention?: boolean
    size?: 'm' | 'l' | 'xl'
  }>(),
  { size: 'm' },
)

const labels = useLabels()
const shown = computed(() => displayedFactStatus(props.status, props.source))
const tip = computed(() =>
  [factStatusLabel(shown.value, labels), props.source].filter(Boolean).join(' · '),
)

const hovered = ref(false)
const focused = ref(false)
const dismissed = ref(false)
const open = computed(() => (hovered.value || focused.value) && !dismissed.value)

const bubble = ref<HTMLElement | null>(null)
const shift = ref(0)
const below = ref(false)
const placed = ref(false)
const MARGIN = 8

// Keeps the bubble inside the viewport: horizontal shift, and below the value when it overflows the top.
async function place() {
  shift.value = 0
  below.value = false
  placed.value = false
  await nextTick()
  const r = bubble.value?.getBoundingClientRect()
  if (!r) return
  if (r.left < MARGIN) shift.value = MARGIN - r.left
  else if (r.right > window.innerWidth - MARGIN) shift.value = window.innerWidth - MARGIN - r.right
  if (r.top < MARGIN) below.value = true
  placed.value = true
}

function onEscape(e: KeyboardEvent) {
  if (e.key !== 'Escape' || !open.value) return
  dismissed.value = true
  e.stopPropagation()
}
// When opened by hover alone, Escape also closes the bubble while focus is elsewhere.
function onDocumentKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value && !focused.value) dismissed.value = true
}
watch(open, (isOpen) => {
  if (isOpen) {
    void place()
    document.addEventListener('keydown', onDocumentKeydown)
  } else {
    document.removeEventListener('keydown', onDocumentKeydown)
  }
})
onBeforeUnmount(() => document.removeEventListener('keydown', onDocumentKeydown))

// On touch, hover and focus fire before click: remember the state before press so the first tap opens the
// bubble instead of closing it immediately.
let openBeforePointer: boolean | null = null
function toggle() {
  const wasOpen = openBeforePointer ?? open.value
  openBeforePointer = null
  dismissed.value = wasOpen
}

function leave() {
  hovered.value = false
  if (!focused.value) dismissed.value = false
}
function blur() {
  focused.value = false
  if (!hovered.value) dismissed.value = false
}
</script>

<template>
  <button
    type="button"
    class="sg-fact"
    :class="[`sg-fact--${size}`, `sg-fact--${shown}`, { 'sg-fact--attn': attention }]"
    @mouseenter="hovered = true"
    @mouseleave="leave"
    @focus="focused = true"
    @blur="blur"
    @pointerdown="openBeforePointer = open"
    @click="toggle"
    @keydown="onEscape"
  >
    <span v-if="shown === 'hypothesis'" class="approx" aria-hidden="true">≈</span>
    <span class="v">{{ value }}</span>
    <span v-if="unit" class="u">&#8239;{{ unit }}</span>
    <span v-if="shown === 'toverify'" class="flag" aria-hidden="true" />
    <span class="sg-visually-hidden"> ({{ tip }})</span>
    <span
      v-if="open"
      ref="bubble"
      class="tip"
      :class="{ below, placed }"
      :style="{ '--tip-shift': `${shift}px` }"
      aria-hidden="true"
      data-sg-fact-tip
      :data-placed="placed || undefined"
      >{{ tip }}</span
    >
  </button>
</template>

<style scoped>
.sg-fact {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: inherit;
  white-space: nowrap;
  cursor: help;
}

.sg-fact--m .v {
  font-size: var(--t-m);
  font-weight: 550;
}

.sg-fact--l .v {
  font-size: var(--t-xl);
  font-weight: 500;
  letter-spacing: -0.02em;
}

.sg-fact--xl .v {
  font-size: var(--t-2xl);
  font-weight: 400;
  letter-spacing: -0.03em;
}

.u {
  color: var(--ink-3);
  font-size: var(--t-s);
}

.sg-fact--l .u,
.sg-fact--xl .u {
  font-size: var(--t-m);
}

.sg-fact--hypothesis {
  text-decoration: underline dotted var(--ink-3);
  text-underline-offset: 5px;
}

.sg-fact--hypothesis .v {
  color: var(--ink-2);
  font-style: italic;
}

.approx {
  margin-inline-end: 3px;
  color: var(--ink-3);
  font-size: 0.9em;
}

.sg-fact--toverify .v {
  text-decoration: underline solid var(--attn-mark);
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
}

.flag {
  align-self: center;
  width: 7px;
  height: 7px;
  margin-inline-start: 6px;
  border-radius: 50%;
  background: var(--attn-mark);
}

.sg-fact--attn .v {
  color: var(--attn);
}

/* Tooltip: same tokens as the PrimeVue Tooltip from the preset. */
.tip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  z-index: 20;
  width: max-content;
  max-width: min(20rem, calc(100vw - 16px));
  padding: var(--s2) var(--s3);
  border-radius: var(--r-s);
  background: var(--sg-tooltip-background);
  color: var(--sg-tooltip-text);
  box-shadow: var(--sg-tooltip-shadow);
  font-size: var(--t-s);
  font-style: normal;
  font-weight: var(--w-regular);
  letter-spacing: 0;
  line-height: var(--lh-ui);
  white-space: normal;
  overflow-wrap: anywhere;
  cursor: text;
  transform: translateX(calc(-50% + var(--tip-shift, 0px)));
  visibility: hidden;
}

/* Shown once placed inside the viewport: no brief flash off screen. */
.tip.placed {
  visibility: visible;
  animation: sg-fade var(--m-fast) var(--ease);
}

/* Invisible bridge over the 8 px gap: moving from the value to the bubble keeps it open. */
.tip::before {
  content: '';
  position: absolute;
  inset: 100% 0 -8px;
}

.tip.below {
  top: calc(100% + 8px);
  bottom: auto;
}

.tip.below::before {
  inset: -8px 0 100%;
}
</style>
