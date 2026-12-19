<script setup lang="ts">
// Floating glass dock. Items magnify by their distance to the pointer (one rAF-coalesced pointer handler on the
// dock, transforms only); keyboard users get a roving tabindex with arrow keys / Home / End (RTL-aware) and the
// same magnification on focus. Active item: `aria-current="page"`. Labels appear as tooltips on hover and focus.
// Magnification is disabled on touch devices and under the static profile.
import { onBeforeUnmount, ref } from 'vue'
import { useDirection } from '../composables/useDirection'
import { nextRovingIndex } from '../composables/useRovingTabindex'
import { finePointer, motionAllowed } from '../motion/preferences'
import type { DockItem } from '../types'

const props = withDefaults(
  defineProps<{
    items: DockItem[]
    /** Id of the current destination. */
    active?: string
    label?: string
    /** Maximum scale of the item under the pointer. */
    magnification?: number
    /** Pointer distance (px) over which neighbours are magnified. */
    reach?: number
    orientation?: 'horizontal' | 'vertical'
  }>(),
  {
    active: undefined,
    label: 'Dock',
    magnification: 1.45,
    reach: 120,
    orientation: 'horizontal',
  },
)

const emit = defineEmits<{ select: [item: DockItem, event: MouseEvent | KeyboardEvent] }>()
const root = ref<HTMLElement | null>(null)
const itemEls = ref<HTMLElement[]>([])
const focusIndex = ref(
  Math.max(
    0,
    props.items.findIndex((i) => i.id === props.active),
  ),
)
const scales = ref<number[]>([])
const { dir } = useDirection(root)
let frame = 0
// Size transitions only while magnifying (and briefly after, to settle back): never on viewport resize.
const magnifying = ref(false)
let settleTimer: ReturnType<typeof setTimeout> | undefined
function startMagnifying() {
  clearTimeout(settleTimer)
  magnifying.value = true
}
let pending: PointerEvent | null = null

function apply() {
  frame = 0
  const event = pending
  if (!event) return
  const horizontal = props.orientation === 'horizontal'
  scales.value = itemEls.value.map((el) => {
    const rect = el.getBoundingClientRect()
    const centre = horizontal ? rect.left + rect.width / 2 : rect.top + rect.height / 2
    const distance = Math.abs((horizontal ? event.clientX : event.clientY) - centre)
    const t = Math.max(0, 1 - distance / props.reach)
    // Cosine falloff: smooth shoulder, no sharp edge between neighbours.
    return 1 + (props.magnification - 1) * (0.5 - 0.5 * Math.cos(Math.PI * t))
  })
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerType === 'touch' || !finePointer() || !motionAllowed()) return
  startMagnifying()
  pending = event
  if (!frame) frame = requestAnimationFrame(apply)
}

function reset() {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  pending = null
  scales.value = []
  clearTimeout(settleTimer)
  settleTimer = setTimeout(() => (magnifying.value = false), 450)
}

function onKeydown(event: KeyboardEvent, index: number) {
  const next = nextRovingIndex(props.items.length, index, event.key, {
    orientation: props.orientation,
    dir: dir.value,
    isDisabled: (i) => !!props.items[i]?.disabled,
  })
  if (next === null) return
  event.preventDefault()
  focusIndex.value = next
  itemEls.value[next]?.focus()
}

function focusScale(index: number) {
  if (!motionAllowed()) return
  startMagnifying()
  scales.value = props.items.map((_, i) =>
    i === index ? props.magnification * 0.9 : Math.abs(i - index) === 1 ? 1.12 : 1,
  )
}

function onActivate(item: DockItem, event: MouseEvent | KeyboardEvent) {
  if (item.disabled) {
    event.preventDefault()
    return
  }
  emit('select', item, event)
}

onBeforeUnmount(() => {
  reset()
  clearTimeout(settleTimer)
})
</script>

<template>
  <nav ref="root" class="sg-dock-nav" :aria-label="label">
    <ul
      class="sg-dock sg-mat sg-mat--frosted sg-depth-4"
      :data-orientation="orientation"
      :data-magnifying="magnifying || undefined"
      @pointermove="onPointerMove"
      @pointerleave="reset"
    >
      <li
        v-for="(item, index) in items"
        :key="item.id"
        class="slot"
        :style="{ '--_s': scales[index] ?? 1 }"
      >
        <component
          :is="item.href && !item.disabled ? 'a' : 'button'"
          :ref="
            (el: unknown) =>
              el && (itemEls[index] = ((el as { $el?: HTMLElement }).$el ?? el) as HTMLElement)
          "
          class="item"
          :href="item.href && !item.disabled ? item.href : undefined"
          :type="item.href && !item.disabled ? undefined : 'button'"
          :tabindex="index === focusIndex ? 0 : -1"
          :aria-current="item.id === active ? 'page' : undefined"
          :aria-disabled="item.disabled || undefined"
          @click="onActivate(item, $event)"
          @keydown="onKeydown($event, index)"
          @focus="((focusIndex = index), focusScale(index))"
          @blur="reset"
        >
          <component :is="item.icon" v-if="item.icon" :size="20" aria-hidden="true" />
          <span v-else class="initial" aria-hidden="true">{{ item.label.charAt(0) }}</span>
          <!-- The tooltip text is the accessible name, so name and visible label always match. -->
          <span class="tip">{{ item.label }}</span>
          <span v-if="item.badge !== undefined" class="badge"
            ><span class="sg-visually-hidden">, </span>{{ item.badge }}</span
          >
        </component>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.sg-dock-nav {
  display: inline-block;
}

.sg-dock {
  display: flex;
  align-items: flex-end;
  gap: var(--s1-5);
  margin: 0;
  padding: var(--s2);
  border-radius: var(--r-xl);
  list-style: none;
  /* Magnification resizes slots (neighbours must make room, as in a real dock): keep that layout work local. */
  contain: layout style;
}

.sg-dock[data-orientation='vertical'] {
  flex-direction: column;
  align-items: flex-start;
}

.slot {
  --_size: clamp(36px, 11vw, 44px);
  position: relative;
  width: calc(var(--_size) * var(--_s));
  height: calc(var(--_size) * var(--_s));
}

[data-magnifying] .slot {
  transition:
    width var(--spring-snappy-duration) var(--spring-snappy),
    height var(--spring-snappy-duration) var(--spring-snappy);
}

.item {
  position: relative;
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  border: 0;
  border-radius: var(--r-m);
  background: var(--chip-strong);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.5),
    0 0 0 1px var(--rule-soft);
  color: var(--ink-2);
  font: inherit;
  text-decoration: none;
  cursor: pointer;
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.item:hover {
  background: var(--sg-active);
  color: var(--ink);
}

.item:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

.item[aria-current='page'] {
  color: var(--ink);
  background: var(--sg-active);
}

.item[aria-current='page']::after {
  content: '';
  position: absolute;
  bottom: -6px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--now);
}

.item[aria-disabled='true'] {
  cursor: not-allowed;
  opacity: var(--opacity-disabled);
}

.initial {
  font-weight: var(--w-semibold);
}

.badge {
  position: absolute;
  top: -4px;
  inset-inline-end: -4px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: var(--r-pill);
  background: var(--fault);
  color: #fff;
  font-size: 10px;
  font-weight: var(--w-bold);
  line-height: 16px;
  text-align: center;
}

.tip {
  position: absolute;
  bottom: calc(100% + 10px);
  /* Centred over the item (logical, RTL-safe) so hidden tips never overflow the viewport edge. */
  inset-inline: -64px;
  width: max-content;
  margin-inline: auto;
  padding: 3px 8px;
  border-radius: var(--r-s);
  background: var(--sg-tooltip-background);
  box-shadow: var(--sg-tooltip-shadow);
  color: var(--sg-tooltip-text);
  font-size: var(--t-xs);
  white-space: nowrap;
  opacity: 0;
  translate: 0 4px;
  transition:
    opacity var(--m-fast) var(--ease),
    translate var(--m-fast) var(--ease);
  pointer-events: none;
}

[data-orientation='vertical'] .tip {
  bottom: auto;
  inset-inline: auto;
  margin-inline: 0;
  inset-inline-start: calc(100% + 10px);
  translate: 0 0;
}

.item:hover .tip,
.item:focus-visible .tip {
  opacity: 1;
  translate: 0 0;
}

@media (forced-colors: active) {
  .item {
    border: 1px solid ButtonText;
  }
}
</style>
