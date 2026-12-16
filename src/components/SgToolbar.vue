<script setup lang="ts">
// Accessible WAI-ARIA toolbar: one tab stop shared by its controls (roving tabindex), arrow-key
// navigation, Home/End, optional wrap-around and RTL-aware horizontal keys. Items remain native
// controls rendered in the default slot; groups are plain `role="group"` containers.
import { computed, onBeforeUnmount, onMounted, onUpdated, ref } from 'vue'
import { useLabels } from '../labels'

const props = withDefaults(
  defineProps<{
    orientation?: 'horizontal' | 'vertical'
    ariaLabel?: string
    loop?: boolean
  }>(),
  { orientation: 'horizontal', loop: true },
)

const labels = useLabels()
const ariaLabelText = computed(() => props.ariaLabel ?? labels.toolbar)

const root = ref<HTMLElement | null>(null)
let activeItem: HTMLElement | null = null
let observer: MutationObserver | undefined

// Native controls and ARIA widgets that can hold focus inside the toolbar.
const ITEM_SELECTOR = [
  'button',
  'a[href]',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="combobox"]',
  '[role="spinbutton"]',
  '[role="textbox"]',
  '[role="searchbox"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="tab"]',
].join(', ')

// Text-entry controls keep their own key handling (cursor movement, selection, editing).
const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

function isUnavailable(item: HTMLElement): boolean {
  if (item.hasAttribute('disabled') || item.matches(':disabled')) return true
  if (item.getAttribute('aria-disabled') === 'true') return true
  if (item.closest('[hidden], [inert]')) return true
  if (typeof window !== 'undefined') {
    try {
      // A control hidden by display:none or visibility:hidden on itself or on any
      // ancestor up to the toolbar root must stay out of the roving tabindex.
      // `display` is not inherited, so checking the element's own computed style
      // misses parents that hide their whole subtree — those would otherwise keep
      // tabindex="0" and become the keyboard entry point while invisible.
      let node: Element | null = item
      const rootEl = root.value
      while (node) {
        const style = window.getComputedStyle(node)
        if (style.display === 'none' || style.visibility === 'hidden') return true
        if (node === rootEl) break
        node = node.parentElement
      }
    } catch {
      // Environments without computed styles rely on the attribute checks above.
    }
  }
  return false
}

function candidates(): HTMLElement[] {
  const el = root.value
  if (!el) return []
  return Array.from(el.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).filter(
    (item) => item.closest(ITEM_SELECTOR) === item,
  )
}

function enabledItems(): HTMLElement[] {
  return candidates().filter((item) => !isUnavailable(item))
}

// Keep exactly one item in the page tab sequence. The preferred item wins when it is still
// available; otherwise the previously active item, otherwise the first enabled item.
function applyRoving(preferred?: HTMLElement | null): void {
  const all = candidates()
  const enabled = all.filter((item) => !isUnavailable(item))
  let next: HTMLElement | null = null
  if (preferred && enabled.includes(preferred)) next = preferred
  else if (activeItem && enabled.includes(activeItem)) next = activeItem
  else next = enabled[0] ?? null
  activeItem = next
  for (const item of all) {
    const value = item === next ? '0' : '-1'
    if (item.getAttribute('tabindex') !== value) item.setAttribute('tabindex', value)
  }
}

function isRtl(el: HTMLElement): boolean {
  const host = el.closest('[dir]')
  const attr = host?.getAttribute('dir')?.toLowerCase()
  if (attr === 'rtl') return true
  if (attr === 'ltr') return false
  try {
    return window.getComputedStyle(el).direction?.toLowerCase() === 'rtl'
  } catch {
    return false
  }
}

function onFocusIn(event: FocusEvent): void {
  const rootEl = root.value
  const target = event.target as HTMLElement | null
  if (!rootEl || !target || !rootEl.contains(target)) return
  const item = target.closest<HTMLElement>(ITEM_SELECTOR)
  if (!item || !rootEl.contains(item) || isUnavailable(item)) return
  activeItem = item
  applyRoving(item)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
  const rootEl = root.value
  const target = event.target as HTMLElement | null
  if (!rootEl || !target || !rootEl.contains(target)) return
  if (target.closest(EDITABLE_SELECTOR)) return
  const item = target.closest<HTMLElement>(ITEM_SELECTOR)
  if (!item || !rootEl.contains(item) || isUnavailable(item)) return

  const horizontal = props.orientation === 'horizontal'
  let direction: 'next' | 'prev' | 'first' | 'last'
  switch (event.key) {
    case 'ArrowRight':
      if (!horizontal) return
      direction = isRtl(item) ? 'prev' : 'next'
      break
    case 'ArrowLeft':
      if (!horizontal) return
      direction = isRtl(item) ? 'next' : 'prev'
      break
    case 'ArrowDown':
      if (horizontal) return
      direction = 'next'
      break
    case 'ArrowUp':
      if (horizontal) return
      direction = 'prev'
      break
    case 'Home':
      direction = 'first'
      break
    case 'End':
      direction = 'last'
      break
    default:
      return
  }

  const items = enabledItems()
  if (!items.length) return
  const currentIndex = items.indexOf(item)
  let nextIndex: number

  if (direction === 'first') nextIndex = 0
  else if (direction === 'last') nextIndex = items.length - 1
  else {
    const delta = direction === 'next' ? 1 : -1
    if (currentIndex < 0) nextIndex = direction === 'next' ? 0 : items.length - 1
    else {
      const raw = currentIndex + delta
      if (props.loop) nextIndex = (raw + items.length) % items.length
      else if (raw < 0 || raw >= items.length) {
        event.preventDefault()
        return
      } else nextIndex = raw
    }
  }

  event.preventDefault()
  const next = items[nextIndex]!
  activeItem = next
  applyRoving(next)
  next.focus()
}

onMounted(() => {
  applyRoving()
  if (typeof MutationObserver !== 'undefined' && root.value) {
    observer = new MutationObserver(() => applyRoving())
    observer.observe(root.value, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['disabled', 'aria-disabled', 'hidden', 'inert', 'style', 'class', 'type'],
    })
  }
})

onUpdated(() => {
  applyRoving()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = undefined
})
</script>

<template>
  <div
    ref="root"
    class="sg-toolbar"
    role="toolbar"
    :aria-label="ariaLabelText"
    :aria-orientation="orientation"
    :data-orientation="orientation"
    @focusin="onFocusIn"
    @keydown="onKeydown"
  >
    <slot />
  </div>
</template>

<style scoped>
.sg-toolbar {
  --sg-toolbar-gap: var(--s1);
  --sg-toolbar-pad-block: var(--sg-control-py);
  --sg-toolbar-pad-inline: var(--sg-control-px);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sg-toolbar-gap);
  min-inline-size: 0;
  padding-block: var(--sg-toolbar-pad-block);
  padding-inline: var(--sg-toolbar-pad-inline);
  border: 1px solid var(--rule);
  border-radius: var(--r-l);
  background: var(--sg-glass);
  color: var(--ink);
  -webkit-backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));
  backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));
  box-shadow: var(--elevation-raised);
  text-align: start;
  transition:
    background var(--m-fast) var(--ease),
    box-shadow var(--m-fast) var(--ease);
}

.sg-toolbar[data-orientation='vertical'] {
  flex-direction: column;
  align-items: stretch;
  inline-size: fit-content;
  max-inline-size: 100%;
}

.sg-toolbar :deep([role='group']) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sg-toolbar-gap);
  min-inline-size: 0;
}

.sg-toolbar[data-orientation='vertical'] :deep([role='group']) {
  flex-direction: column;
  align-items: stretch;
}

.sg-toolbar :deep([role='group'] + [role='group']) {
  padding-inline-start: var(--sg-toolbar-pad-inline);
  border-inline-start: 1px solid var(--rule);
}

.sg-toolbar[data-orientation='vertical'] :deep([role='group'] + [role='group']) {
  padding-inline-start: 0;
  padding-block-start: var(--sg-toolbar-pad-block);
  border-inline-start: 0;
  border-block-start: 1px solid var(--rule);
}

@media (prefers-reduced-transparency: reduce) {
  .sg-toolbar {
    background: var(--sg-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

:global(:root.sg-reduce-transparency) .sg-toolbar {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

@media (prefers-reduced-motion: reduce) {
  .sg-toolbar {
    transition-duration: 0s;
  }
}

@media (forced-colors: active) {
  .sg-toolbar {
    border-color: CanvasText;
    background: Canvas;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    box-shadow: none;
  }

  .sg-toolbar :deep([role='group'] + [role='group']) {
    border-inline-start-color: CanvasText;
  }

  .sg-toolbar[data-orientation='vertical'] :deep([role='group'] + [role='group']) {
    border-block-start-color: CanvasText;
  }
}
</style>
