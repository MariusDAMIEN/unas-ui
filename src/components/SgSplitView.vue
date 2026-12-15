<script setup lang="ts">
// Accessible split view / resizable panels. The divider is a focusable WAI-ARIA `separator` with
// value attributes, keyboard support (arrows, Shift, Home, End, Enter), pointer/touch dragging and
// double-click reset. Panels keep their own scroll; nothing is positioned absolutely.
import { computed, onBeforeUnmount, onMounted, ref, useId, watch, type CSSProperties } from 'vue'
import { GripHorizontal, GripVertical } from 'lucide-vue-next'
import { useLabels } from '../labels'
import type { SplitViewOrientation } from '../types'

const props = withDefaults(
  defineProps<{
    /** Percentage of the available space allocated to the start panel (`v-model`). */
    modelValue?: number
    /** Minimum percentage for the start panel. */
    min?: number
    /** Maximum percentage for the start panel; raised to `min` when `min > max`. */
    max?: number
    orientation?: SplitViewOrientation
    /** Keyboard step in percentage points; Shift multiplies it by two. */
    step?: number
    /** Value restored by double-click or Enter. */
    defaultValue?: number
    disabled?: boolean
    ariaLabel?: string
  }>(),
  {
    modelValue: 50,
    min: 15,
    max: 85,
    orientation: 'horizontal',
    step: 5,
    defaultValue: 50,
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
  resize: [value: number]
}>()

const labels = useLabels()
const ariaLabelText = computed(() => props.ariaLabel ?? labels.splitViewHandle)

const startId = useId()
const endId = useId()

const rootEl = ref<HTMLElement | null>(null)
const handleEl = ref<HTMLElement | null>(null)
const rtl = ref(false)
const dragging = ref(false)

function normalize(value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.round(value) : fallback
}

function clamp(value: number, low: number, high: number): number {
  if (!Number.isFinite(value)) return low
  return Math.min(high, Math.max(low, Math.round(value)))
}

// Bounds stay within 0–100. `min` is bounded first; when `min > max`, `max` is raised to `min`.
const effectiveMin = computed(() => Math.min(100, Math.max(0, normalize(props.min, 15))))
const effectiveMax = computed(() => {
  const bounded = Math.min(100, Math.max(0, normalize(props.max, 85)))
  return Math.max(bounded, effectiveMin.value)
})

const effectiveStep = computed(() => {
  const step = Number.isFinite(props.step) ? Math.abs(props.step) : 5
  return step > 0 ? step : 0
})

const defaultResolved = computed(() =>
  clamp(props.defaultValue, effectiveMin.value, effectiveMax.value),
)

const internalValue = ref(clamp(props.modelValue, effectiveMin.value, effectiveMax.value))

watch(
  () => props.modelValue,
  (value) => {
    internalValue.value = clamp(value, effectiveMin.value, effectiveMax.value)
  },
)

const activeValue = computed(() =>
  clamp(internalValue.value, effectiveMin.value, effectiveMax.value),
)

// WAI-ARIA: a divider between left/right panels is a vertical separator, and a divider between
// stacked top/bottom panels is a horizontal separator.
const separatorOrientation = computed<'horizontal' | 'vertical'>(() =>
  props.orientation === 'horizontal' ? 'vertical' : 'horizontal',
)

const startStyle = computed<CSSProperties>(() => ({
  flexGrow: activeValue.value,
  flexShrink: 1,
  flexBasis: '0%',
}))

const endStyle = computed<CSSProperties>(() => ({
  flexGrow: 100 - activeValue.value,
  flexShrink: 1,
  flexBasis: '0%',
}))

function applyValue(next: number): void {
  const clamped = clamp(next, effectiveMin.value, effectiveMax.value)
  if (clamped === activeValue.value) return
  internalValue.value = clamped
  emit('update:modelValue', clamped)
  emit('resize', clamped)
}

function detectRtl(): boolean {
  const el = rootEl.value
  if (el) {
    const host = el.closest('[dir]')
    const attr = host?.getAttribute('dir')?.toLowerCase()
    if (attr === 'rtl') return true
    if (attr === 'ltr') return false
    try {
      const computedDirection = window.getComputedStyle(el).direction?.toLowerCase()
      if (computedDirection === 'rtl') return true
    } catch {
      // Environments without computed styles fall back to the document direction below.
    }
  }
  if (typeof document !== 'undefined') {
    const docDir =
      document.documentElement?.dir?.toLowerCase() ||
      document.documentElement?.getAttribute('dir')?.toLowerCase()
    if (docDir === 'rtl') return true
  }
  return false
}

function syncRtl(): boolean {
  const value = detectRtl()
  rtl.value = value
  return value
}

onMounted(() => {
  syncRtl()
})

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  const current = activeValue.value
  const step = event.shiftKey ? effectiveStep.value * 2 : effectiveStep.value

  switch (event.key) {
    case 'ArrowLeft':
    case 'ArrowRight': {
      if (props.orientation !== 'horizontal') return
      event.preventDefault()
      const isRtl = syncRtl()
      const growsStart = event.key === 'ArrowRight' ? !isRtl : isRtl
      applyValue(current + (growsStart ? step : -step))
      break
    }
    case 'ArrowUp':
    case 'ArrowDown': {
      if (props.orientation !== 'vertical') return
      event.preventDefault()
      const growsStart = event.key === 'ArrowDown'
      applyValue(current + (growsStart ? step : -step))
      break
    }
    case 'Home':
      event.preventDefault()
      applyValue(effectiveMin.value)
      break
    case 'End':
      event.preventDefault()
      applyValue(effectiveMax.value)
      break
    case 'Enter':
      event.preventDefault()
      applyValue(defaultResolved.value)
      break
  }
}

let dragPointerId: number | null = null

function capturePointer(target: Element, pointerId: number): void {
  const element = target as Element & { setPointerCapture?: (id: number) => void }
  if (typeof element.setPointerCapture === 'function') {
    try {
      element.setPointerCapture(pointerId)
    } catch {
      // Pointer capture is an optional enhancement (not implemented in jsdom).
    }
  }
}

function releasePointer(target: Element, pointerId: number): void {
  const element = target as Element & { releasePointerCapture?: (id: number) => void }
  if (typeof element.releasePointerCapture === 'function') {
    try {
      element.releasePointerCapture(pointerId)
    } catch {
      // Ignore capture errors for pointers that are already released.
    }
  }
}

function addDragListeners(): void {
  if (typeof window === 'undefined') return
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerCancel)
}

function removeDragListeners(): void {
  if (typeof window === 'undefined') return
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerCancel)
}

function onPointerDown(event: PointerEvent): void {
  if (props.disabled) return
  if (typeof event.button === 'number' && event.button > 0) return
  event.preventDefault()
  const pointerId = typeof event.pointerId === 'number' ? event.pointerId : null
  dragPointerId = pointerId
  dragging.value = true
  handleEl.value?.focus()
  if (handleEl.value && pointerId !== null) capturePointer(handleEl.value, pointerId)
  addDragListeners()
  syncRtl()
}

function updateFromPointer(event: PointerEvent): void {
  const el = rootEl.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (props.orientation === 'horizontal') {
    if (!rect.width) return
    const isRtl = detectRtl()
    const ratio = isRtl
      ? (rect.right - event.clientX) / rect.width
      : (event.clientX - rect.left) / rect.width
    applyValue(ratio * 100)
    return
  }
  if (!rect.height) return
  applyValue(((event.clientY - rect.top) / rect.height) * 100)
}

function onPointerMove(event: PointerEvent): void {
  if (!dragging.value || props.disabled) return
  if (
    dragPointerId !== null &&
    typeof event.pointerId === 'number' &&
    event.pointerId !== dragPointerId
  ) {
    return
  }
  if (event.cancelable) event.preventDefault()
  updateFromPointer(event)
}

function endDrag(): void {
  if (!dragging.value) return
  dragging.value = false
  const pointerId = dragPointerId
  dragPointerId = null
  removeDragListeners()
  if (handleEl.value && pointerId !== null) releasePointer(handleEl.value, pointerId)
}

function onPointerUp(): void {
  endDrag()
}

function onPointerCancel(): void {
  endDrag()
}

function onDoubleClick(event: MouseEvent): void {
  if (props.disabled) return
  event.preventDefault()
  applyValue(defaultResolved.value)
}

onBeforeUnmount(() => {
  removeDragListeners()
})
</script>

<template>
  <div
    ref="rootEl"
    class="sg-split-view"
    :data-orientation="orientation"
    :data-rtl="rtl ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
  >
    <div
      :id="startId"
      class="sg-split-view-panel sg-split-view-start"
      tabindex="0"
      :style="startStyle"
    >
      <slot name="start" />
    </div>
    <div
      ref="handleEl"
      class="sg-split-view-handle"
      role="separator"
      :tabindex="disabled ? -1 : 0"
      :aria-orientation="separatorOrientation"
      :aria-valuemin="effectiveMin"
      :aria-valuemax="effectiveMax"
      :aria-valuenow="activeValue"
      :aria-valuetext="`${activeValue}%`"
      :aria-label="ariaLabelText"
      :aria-controls="startId"
      :aria-disabled="disabled ? 'true' : undefined"
      :data-dragging="dragging ? 'true' : undefined"
      @keydown="onKeydown"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @dblclick="onDoubleClick"
    >
      <slot name="handle" :value="activeValue" :orientation="orientation">
        <span class="sg-split-view-line" aria-hidden="true"></span>
        <span class="sg-split-view-grip" aria-hidden="true">
          <GripVertical v-if="orientation === 'horizontal'" :size="14" :stroke-width="1.8" />
          <GripHorizontal v-else :size="14" :stroke-width="1.8" />
        </span>
      </slot>
    </div>
    <div :id="endId" class="sg-split-view-panel sg-split-view-end" tabindex="0" :style="endStyle">
      <slot name="end" />
    </div>
  </div>
</template>

<style scoped>
.sg-split-view {
  display: flex;
  min-width: 0;
  min-height: 0;
  max-width: 100%;
  overflow: hidden;
  border: 1px solid var(--rule);
  border-radius: var(--r-m);
  background: var(--sg-solid);
  color: var(--ink);
}

/* Vertical panels stack; horizontal panels follow the writing direction, so in RTL the first
   (start) panel is laid out on the right without an extra row-reverse inversion. */
.sg-split-view[data-orientation='horizontal'] {
  flex-direction: row;
}

.sg-split-view[data-orientation='vertical'] {
  flex-direction: column;
}

.sg-split-view-panel {
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  padding: var(--s4);
}

/* Panels are focusable scroll regions (WCAG 2.1.1 / 2.1.3): keep the focus ring visible inside
   the clipping container. */
.sg-split-view-panel:focus-visible {
  outline-offset: calc(-1 * var(--focus-ring-offset));
}

.sg-split-view-handle {
  display: grid;
  flex: none;
  place-items: center;
  box-sizing: border-box;
  color: var(--ink-3);
  background: transparent;
  border-radius: var(--r-xs);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

/* Effective touch target: the handle is at least 24 px thick in its cross axis. */
.sg-split-view[data-orientation='horizontal'] .sg-split-view-handle {
  inline-size: 24px;
  cursor: col-resize;
}

.sg-split-view[data-orientation='vertical'] .sg-split-view-handle {
  block-size: 24px;
  cursor: row-resize;
}

.sg-split-view-handle:hover {
  background: var(--chip);
  color: var(--ink);
}

.sg-split-view-handle[data-dragging='true'] {
  background: var(--now-wash);
  color: var(--ink);
}

.sg-split-view-handle:focus-visible {
  color: var(--ink);
  outline-offset: calc(-1 * var(--focus-ring-offset));
}

.sg-split-view-line {
  grid-area: 1 / 1;
  border-radius: var(--r-pill);
  background: var(--sg-control-border);
  transition: background var(--m-fast) var(--ease);
}

.sg-split-view[data-orientation='horizontal'] .sg-split-view-line {
  inline-size: 2px;
  block-size: 100%;
}

.sg-split-view[data-orientation='vertical'] .sg-split-view-line {
  block-size: 2px;
  inline-size: 100%;
}

.sg-split-view-grip {
  display: inline-grid;
  grid-area: 1 / 1;
  place-items: center;
  padding: 2px;
  border-radius: var(--r-pill);
  background: var(--sg-solid);
  color: var(--ink-3);
  box-shadow: 0 0 0 1px var(--rule);
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.sg-split-view-handle:hover .sg-split-view-grip,
.sg-split-view-handle[data-dragging='true'] .sg-split-view-grip {
  color: var(--ink);
}

.sg-split-view[data-disabled='true'] .sg-split-view-handle {
  cursor: not-allowed;
  color: var(--ink-disabled);
}

.sg-split-view[data-disabled='true'] .sg-split-view-handle:hover {
  background: transparent;
}

.sg-split-view[data-disabled='true'] .sg-split-view-line {
  background: var(--rule);
}

.sg-split-view[data-disabled='true'] .sg-split-view-grip {
  color: var(--ink-disabled);
}

/* No size transition is ever applied to panels, including while dragging. */
@media (prefers-reduced-motion: reduce) {
  .sg-split-view-handle,
  .sg-split-view-line,
  .sg-split-view-grip {
    transition: none;
  }
}

:global(:root.sg-reduce-motion) .sg-split-view-handle,
:global(:root.sg-reduce-motion) .sg-split-view-line,
:global(:root.sg-reduce-motion) .sg-split-view-grip {
  transition: none;
}

@media (forced-colors: active) {
  .sg-split-view {
    border-color: CanvasText;
  }

  .sg-split-view-handle {
    color: CanvasText;
  }

  .sg-split-view-line {
    background: CanvasText;
  }

  .sg-split-view-grip {
    border: 1px solid CanvasText;
    background: Canvas;
    color: CanvasText;
    box-shadow: none;
  }

  .sg-split-view-handle:focus-visible {
    outline-color: Highlight;
  }
}
</style>
