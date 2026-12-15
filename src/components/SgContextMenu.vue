<script setup lang="ts">
// Accessible context menu following the WAI-ARIA Menu Button / Context Menu pattern. The trigger slot
// receives the contextmenu and keyboard listeners (Shift+F10 / ContextMenu), the teleported menu uses
// roving tabindex with arrow-key navigation, Home/End, type-ahead, Enter/Space activation and Escape.
// Position is fixed and clamped inside the viewport (flipping horizontally and vertically, mirrored in
// RTL). Focus only returns to the trigger when it was inside the menu.
import {
  Comment,
  cloneVNode,
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useId,
  useSlots,
  watch,
} from 'vue'
import SgKbd from './SgKbd.vue'
import { useLabels } from '../labels'
import type { ContextMenuItem } from '../types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    items: ContextMenuItem[]
    disabled?: boolean
    ariaLabel?: string
    /** Open state (`v-model:open`, optional): uncontrolled when omitted. */
    open?: boolean
  }>(),
  { disabled: false, open: undefined },
)

const emit = defineEmits<{
  'update:open': [open: boolean]
  select: [id: string, item: ContextMenuItem]
}>()

const labels = useLabels()
const ariaLabelText = computed(() => props.ariaLabel ?? labels.contextMenu)

const VIEWPORT_MARGIN = 8
const TYPEAHEAD_DELAY = 500

const slots = useSlots()
const attrs = useAttrs()

const menuId = `sg-context-menu-${useId().replace(/[^a-zA-Z0-9_-]+/g, '-')}`
const internalOpen = ref(false)
const isOpen = computed(() => props.open ?? internalOpen.value)

const activeId = ref<string | null>(null)
const menuDir = ref<'ltr' | 'rtl'>('ltr')
const position = ref({ left: 0, top: 0 })
const anchor = ref<{ x: number; y: number } | null>(null)

const menuEl = ref<HTMLElement | null>(null)
let triggerEl: HTMLElement | null = null
const itemEls = new Map<string, HTMLElement>()
let typeaheadBuffer = ''
let typeaheadTimer: ReturnType<typeof setTimeout> | undefined
let listenersAttached = false

function setTriggerEl(el: unknown): void {
  triggerEl = el instanceof HTMLElement ? el : null
}

function setItemEl(id: string, el: unknown): void {
  if (el instanceof HTMLElement) itemEls.set(id, el)
  else itemEls.delete(id)
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

interface MenuEntry {
  key: string
  type: 'item' | 'separator'
  item?: ContextMenuItem
}

const entries = computed<MenuEntry[]>(() => {
  const result: MenuEntry[] = []
  for (const item of props.items) {
    if (item.separatorBefore) result.push({ key: `sep-${item.id}`, type: 'separator' })
    result.push({ key: `item-${item.id}`, type: 'item', item })
  }
  return result
})

const enabledItems = computed(() => props.items.filter((item) => !item.disabled))

const menuStyle = computed(() => ({
  left: `${position.value.left}px`,
  top: `${position.value.top}px`,
}))

function firstEnabledId(): string | null {
  return enabledItems.value[0]?.id ?? null
}

function detectDir(): 'ltr' | 'rtl' {
  const explicit = triggerEl?.closest('[dir]')?.getAttribute('dir')
  if (explicit === 'rtl' || explicit === 'ltr') return explicit
  return document.documentElement.getAttribute('dir') === 'rtl' ? 'rtl' : 'ltr'
}

function triggerPoint(): { x: number; y: number } {
  const rect = triggerEl?.getBoundingClientRect()
  const dir = detectDir()
  if (!rect) return { x: 0, y: 0 }
  return { x: dir === 'rtl' ? rect.right : rect.left, y: rect.bottom }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max))
}

function computePosition(
  x: number,
  y: number,
  width: number,
  height: number,
): { left: number; top: number } {
  const vw = window.innerWidth || document.documentElement.clientWidth || 0
  const vh = window.innerHeight || document.documentElement.clientHeight || 0
  const rtl = menuDir.value === 'rtl'
  let left: number
  if (rtl) {
    // Logical inline-start is the right edge: grow leftwards from the anchor, flip rightwards on overflow.
    left = x - width
    if (left < VIEWPORT_MARGIN) left = x
  } else {
    left = x
    if (left + width > vw - VIEWPORT_MARGIN) left = x - width
  }
  left = clamp(left, VIEWPORT_MARGIN, vw - width - VIEWPORT_MARGIN)
  let top = y
  if (top + height > vh - VIEWPORT_MARGIN) top = y - height
  top = clamp(top, VIEWPORT_MARGIN, vh - height - VIEWPORT_MARGIN)
  return { left, top }
}

function positionMenu(): void {
  const el = menuEl.value
  if (!el) return
  const point = anchor.value ?? triggerPoint()
  if (!anchor.value) anchor.value = point
  const rect = el.getBoundingClientRect()
  position.value = computePosition(point.x, point.y, rect.width, rect.height)
}

function focusActiveItem(): void {
  if (!activeId.value) return
  itemEls.get(activeId.value)?.focus()
}

function setActive(item: ContextMenuItem, focus = false): void {
  if (item.disabled) return
  activeId.value = item.id
  if (focus) focusActiveItem()
}

function moveActive(delta: number): void {
  const enabled = enabledItems.value
  if (!enabled.length) return
  const currentIndex = enabled.findIndex((item) => item.id === activeId.value)
  const start = currentIndex < 0 ? (delta > 0 ? -1 : 0) : currentIndex
  const nextIndex = (start + delta + enabled.length) % enabled.length
  setActive(enabled[nextIndex]!, true)
}

function moveToEdge(edge: 'first' | 'last'): void {
  const enabled = enabledItems.value
  if (!enabled.length) return
  setActive(edge === 'first' ? enabled[0]! : enabled[enabled.length - 1]!, true)
}

function onItemFocus(item: ContextMenuItem): void {
  if (!item.disabled) activeId.value = item.id
}

function onItemHover(item: ContextMenuItem): void {
  if (!item.disabled) activeId.value = item.id
}

function closeMenu(options: { restoreFocus?: boolean } = {}): void {
  if (!isOpen.value) return
  const restoreFocus = options.restoreFocus ?? true
  const focusInside = menuEl.value?.contains(document.activeElement) ?? false
  internalOpen.value = false
  activeId.value = null
  anchor.value = null
  emit('update:open', false)
  if (restoreFocus && focusInside) triggerEl?.focus()
}

function activate(item: ContextMenuItem | undefined): void {
  if (!item || item.disabled || props.disabled) return
  emit('select', item.id, item)
  closeMenu({ restoreFocus: true })
}

function openAt(x: number, y: number): void {
  if (props.disabled) return
  anchor.value = { x, y }
  menuDir.value = detectDir()
  if (isOpen.value) {
    void nextTick(positionMenu)
    return
  }
  internalOpen.value = true
  emit('update:open', true)
}

function openFromTrigger(): void {
  if (props.disabled) return
  const point = triggerPoint()
  menuDir.value = detectDir()
  anchor.value = point
  if (isOpen.value) {
    void nextTick(positionMenu)
    return
  }
  internalOpen.value = true
  emit('update:open', true)
}

function onTriggerContextmenu(event: MouseEvent): void {
  if (props.disabled) return
  event.preventDefault()
  menuDir.value = detectDir()
  openAt(event.clientX, event.clientY)
}

function onTriggerKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  if (
    (event.shiftKey && event.key === 'F10') ||
    event.key === 'ContextMenu' ||
    event.key === 'Apps'
  ) {
    event.preventDefault()
    openFromTrigger()
  }
}

function resetTypeahead(): void {
  typeaheadBuffer = ''
  if (typeaheadTimer) {
    clearTimeout(typeaheadTimer)
    typeaheadTimer = undefined
  }
}

function typeahead(character: string): void {
  typeaheadBuffer += normalize(character)
  if (typeaheadTimer) clearTimeout(typeaheadTimer)
  typeaheadTimer = setTimeout(resetTypeahead, TYPEAHEAD_DELAY)
  const enabled = enabledItems.value
  if (!enabled.length) return
  const currentIndex = enabled.findIndex((item) => item.id === activeId.value)
  const start = typeaheadBuffer.length > 1 ? Math.max(currentIndex, 0) : currentIndex + 1
  for (let step = 0; step < enabled.length; step += 1) {
    const item = enabled[(start + step + enabled.length) % enabled.length]!
    if (normalize(item.label).startsWith(typeaheadBuffer)) {
      setActive(item, true)
      return
    }
  }
}

function itemFromEventTarget(event: KeyboardEvent): ContextMenuItem | undefined {
  // A focused disabled item does not update activeId: resolve the item from the event target so
  // Enter/Space cannot activate the previously active item by mistake.
  const target = event.target
  if (target instanceof Element) {
    const itemEl = target.closest('[role="menuitem"]')
    if (itemEl) {
      const id = itemEl.getAttribute('data-item-id')
      const item = props.items.find((entry) => entry.id === id)
      if (item) return item
      return undefined
    }
  }
  return props.items.find((entry) => entry.id === activeId.value)
}

function onMenuKeydown(event: KeyboardEvent): void {
  const key = event.key
  if (key === 'ArrowDown') {
    event.preventDefault()
    moveActive(1)
  } else if (key === 'ArrowUp') {
    event.preventDefault()
    moveActive(-1)
  } else if (key === 'Home') {
    event.preventDefault()
    moveToEdge('first')
  } else if (key === 'End') {
    event.preventDefault()
    moveToEdge('last')
  } else if (key === 'Enter' || key === ' ') {
    event.preventDefault()
    activate(itemFromEventTarget(event))
  } else if (key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    resetTypeahead()
    closeMenu({ restoreFocus: true })
  } else if (key === 'Tab') {
    resetTypeahead()
    closeMenu({ restoreFocus: true })
  } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    typeahead(key)
  }
}

function onDocumentPointerDown(event: Event): void {
  const target = event.target as Node | null
  if (!target) return
  if (menuEl.value?.contains(target)) return
  if (triggerEl && (triggerEl === target || triggerEl.contains(target))) return
  closeMenu({ restoreFocus: false })
}

function onViewportChange(event: Event): void {
  if (event.type === 'scroll') {
    const target = event.target
    // Ignore scrolling inside the (scrollable) menu itself, e.g. wheel or focus() moves.
    if (target instanceof Node && menuEl.value?.contains(target)) return
  }
  closeMenu({ restoreFocus: false })
}

function attachListeners(): void {
  if (listenersAttached) return
  document.addEventListener('pointerdown', onDocumentPointerDown, true)
  document.addEventListener('mousedown', onDocumentPointerDown, true)
  window.addEventListener('scroll', onViewportChange, true)
  window.addEventListener('resize', onViewportChange)
  listenersAttached = true
}

function detachListeners(): void {
  if (!listenersAttached) return
  document.removeEventListener('pointerdown', onDocumentPointerDown, true)
  document.removeEventListener('mousedown', onDocumentPointerDown, true)
  window.removeEventListener('scroll', onViewportChange, true)
  window.removeEventListener('resize', onViewportChange)
  listenersAttached = false
}

async function handleOpened(): Promise<void> {
  attachListeners()
  if (!anchor.value) {
    menuDir.value = detectDir()
    anchor.value = triggerPoint()
  }
  activeId.value = firstEnabledId()
  await nextTick()
  if (!isOpen.value) return
  positionMenu()
  focusActiveItem()
}

function handleClosed(): void {
  detachListeners()
  resetTypeahead()
  activeId.value = null
  itemEls.clear()
}

watch(isOpen, (open) => {
  if (open) void handleOpened()
  else handleClosed()
})

onMounted(() => {
  if (isOpen.value) void handleOpened()
})

onBeforeUnmount(() => {
  detachListeners()
  resetTypeahead()
})

const triggerProps = computed(() => ({
  ...attrs,
  'aria-haspopup': 'menu',
  'aria-expanded': isOpen.value ? 'true' : 'false',
  'aria-controls': isOpen.value ? menuId : undefined,
  'aria-disabled': props.disabled ? 'true' : undefined,
  onContextmenu: onTriggerContextmenu,
  onKeydown: onTriggerKeydown,
  ref: setTriggerEl,
}))

const Trigger = () => {
  const nodes = slots.default?.() ?? []
  const first = nodes.find((node) => node.type !== Comment)
  if (!first) return null
  return cloneVNode(first, triggerProps.value)
}

defineExpose({ openAt, close: closeMenu })
</script>

<template>
  <Trigger />
  <Teleport to="body">
    <div
      v-if="isOpen"
      :id="menuId"
      ref="menuEl"
      class="sg-context-menu"
      role="menu"
      :aria-label="ariaLabelText"
      :dir="menuDir"
      :style="menuStyle"
      @keydown="onMenuKeydown"
      @contextmenu.prevent
    >
      <template v-for="entry in entries" :key="entry.key">
        <div v-if="entry.type === 'separator'" class="sg-context-menu-separator" role="separator" />
        <button
          v-else-if="entry.item"
          :ref="(el) => setItemEl(entry.item!.id, el)"
          type="button"
          class="sg-context-menu-item"
          role="menuitem"
          :data-item-id="entry.item.id"
          :tabindex="activeId === entry.item.id ? 0 : -1"
          :aria-disabled="entry.item.disabled ? 'true' : undefined"
          :data-danger="entry.item.danger ? '' : undefined"
          :data-active="activeId === entry.item.id ? '' : undefined"
          @click="activate(entry.item)"
          @focus="onItemFocus(entry.item)"
          @mouseenter="onItemHover(entry.item)"
        >
          <slot name="item" :item="entry.item" :active="activeId === entry.item.id">
            <span class="sg-context-menu-label">{{ entry.item.label }}</span>
            <SgKbd
              v-if="entry.item.shortcut"
              :keys="entry.item.shortcut"
              class="sg-context-menu-kbd"
            />
          </slot>
        </button>
      </template>
    </div>
  </Teleport>
</template>

<style scoped>
.sg-context-menu {
  position: fixed;
  z-index: var(--sg-z-context-menu);
  display: flex;
  flex-direction: column;
  min-inline-size: 12rem;
  max-block-size: min(70vh, 26rem);
  padding-block: var(--s1);
  padding-inline: var(--s1);
  overflow-y: auto;
  border: 1px solid var(--rule);
  border-radius: var(--r-m);
  background: var(--sg-glass-strong);
  color: var(--ink);
  box-shadow: var(--elevation-floating);
  -webkit-backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));
  backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));
  text-align: start;
}

.sg-context-menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s3);
  inline-size: 100%;
  padding-block: var(--sg-option-py);
  padding-inline: var(--sg-option-px);
  border: 0;
  border-radius: var(--r-control);
  background: transparent;
  color: var(--ink);
  font-family: var(--f-text);
  font-size: var(--t-s);
  line-height: var(--lh-ui);
  text-align: start;
  cursor: pointer;
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.sg-context-menu-item:hover,
.sg-context-menu-item[data-active] {
  background: var(--now-wash);
}

.sg-context-menu-item:active {
  background: var(--sg-active);
}

.sg-context-menu-item:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: calc(var(--focus-ring-offset) * -1);
}

.sg-context-menu-item[data-danger] {
  color: var(--fault);
}

.sg-context-menu-item[data-danger]:hover,
.sg-context-menu-item[data-danger][data-active] {
  background: var(--fault-wash);
}

.sg-context-menu-item[aria-disabled='true'] {
  background: transparent;
  color: var(--ink-disabled);
  cursor: not-allowed;
}

.sg-context-menu-label {
  flex: 1;
  min-inline-size: 0;
  text-align: start;
}

.sg-context-menu-kbd {
  flex: none;
}

.sg-context-menu-separator {
  block-size: 1px;
  margin-block: var(--s1);
  margin-inline: 0;
  background: var(--rule-soft);
}

@media (prefers-reduced-transparency: reduce) {
  .sg-context-menu {
    background: var(--sg-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

:global(:root.sg-reduce-transparency) .sg-context-menu {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

@media (prefers-reduced-motion: reduce) {
  .sg-context-menu-item {
    transition-duration: 0s;
  }
}

@media (forced-colors: active) {
  .sg-context-menu {
    border-color: CanvasText;
    background: Canvas;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    box-shadow: none;
  }

  .sg-context-menu-item {
    color: CanvasText;
  }

  .sg-context-menu-item:focus-visible {
    outline-color: Highlight;
  }

  .sg-context-menu-item[aria-disabled='true'] {
    color: GrayText;
  }

  .sg-context-menu-separator {
    background: CanvasText;
  }
}
</style>
