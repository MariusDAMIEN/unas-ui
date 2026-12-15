<script setup lang="ts">
// Accessible command palette following the WAI-ARIA combobox + listbox pattern. Filtering is case and
// diacritic insensitive, words combine with a logical AND, and disabled entries are skipped by the keyboard.
// The dialog is teleported to <body>, makes the rest of the page inert, locks scrolling, traps focus and
// returns focus to the element that was focused before opening.
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { Search } from 'lucide-vue-next'
import SgEmptyState from './SgEmptyState.vue'
import SgKbd from './SgKbd.vue'
import { useLabels } from '../labels'
import type { CommandGroup, CommandItem } from '../types'

const props = defineProps<{
  /** Open state (`v-model:open`). */
  open: boolean
  groups: CommandGroup[]
  placeholder?: string
  emptyText?: string
  ariaLabel?: string
}>()

const emit = defineEmits<{
  'update:open': [open: boolean]
  select: [item: CommandItem]
}>()

const labels = useLabels()
const placeholderText = computed(() => props.placeholder ?? labels.commandPalettePlaceholder)
const emptyTextText = computed(() => props.emptyText ?? labels.commandPaletteEmpty)
const ariaLabelText = computed(() => props.ariaLabel ?? labels.commandPalette)

interface OptionEntry {
  key: string
  optionId: string
  group: CommandGroup
  item: CommandItem
}

interface VisibleGroup {
  group: CommandGroup
  items: OptionEntry[]
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

function domSafe(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]+/g, '-')
}

const baseId = `sg-cmd-${domSafe(useId())}`
const listboxId = `${baseId}-listbox`

function groupLabelId(group: CommandGroup): string {
  return `${baseId}-group-${domSafe(group.id)}`
}

function optionKey(group: CommandGroup, item: CommandItem): string {
  return `${group.id}\u0000${item.id}`
}

function optionIdFor(group: CommandGroup, item: CommandItem): string {
  return `${baseId}-opt-${domSafe(group.id)}-${domSafe(item.id)}`
}

const query = ref('')
const activeKey = ref<string | null>(null)

const terms = computed(() => normalize(query.value).split(/\s+/).filter(Boolean))

function matches(item: CommandItem, needles: string[]): boolean {
  if (!needles.length) return true
  const haystack = normalize(
    [item.label, item.description ?? '', ...(item.keywords ?? [])].join(' '),
  )
  return needles.every((needle) => haystack.includes(needle))
}

const visibleGroups = computed<VisibleGroup[]>(() =>
  props.groups
    .map((group) => ({
      group,
      items: group.items
        .filter((item) => matches(item, terms.value))
        .map<OptionEntry>((item) => ({
          key: optionKey(group, item),
          optionId: optionIdFor(group, item),
          group,
          item,
        })),
    }))
    .filter((entry) => entry.items.length > 0),
)

const hasResults = computed(() => visibleGroups.value.length > 0)

const enabledOptions = computed<OptionEntry[]>(() =>
  visibleGroups.value.flatMap((entry) => entry.items.filter((option) => !option.item.disabled)),
)

const activeOption = computed(
  () => enabledOptions.value.find((entry) => entry.key === activeKey.value) ?? null,
)
const activeOptionId = computed(() => activeOption.value?.optionId)

function isActive(entry: OptionEntry): boolean {
  return !entry.item.disabled && entry.key === activeKey.value
}

const overlayEl = ref<HTMLElement | null>(null)
const panelEl = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)

let previousFocus: HTMLElement | null = null
let modalActive = false
let savedBodyOverflow: string | null = null
let bodyObserver: MutationObserver | undefined
const inerted = new Map<HTMLElement, boolean>()

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function focusables(): HTMLElement[] {
  const panel = panelEl.value
  if (!panel) return []
  return [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)]
}

function applyInert() {
  if (typeof document === 'undefined') return
  const overlay = overlayEl.value
  if (!overlay) return
  let own: Element | null = overlay
  while (own.parentElement && own.parentElement !== document.body) own = own.parentElement
  for (const child of Array.from(document.body.children)) {
    if (child === own || !(child instanceof HTMLElement)) continue
    if (['SCRIPT', 'STYLE', 'LINK', 'TEMPLATE', 'NOSCRIPT'].includes(child.tagName)) continue
    if (inerted.has(child)) continue
    inerted.set(child, child.hasAttribute('inert'))
    child.setAttribute('inert', '')
  }
}

function restoreInert() {
  for (const [element, hadInert] of inerted) {
    if (!hadInert) element.removeAttribute('inert')
  }
  inerted.clear()
}

function lockScroll() {
  if (typeof document === 'undefined' || savedBodyOverflow !== null) return
  savedBodyOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
}

function unlockScroll() {
  if (typeof document === 'undefined' || savedBodyOverflow === null) return
  document.body.style.overflow = savedBodyOverflow
  savedBodyOverflow = null
}

function observeBody() {
  if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return
  bodyObserver = new MutationObserver(() => applyInert())
  bodyObserver.observe(document.body, { childList: true })
}

function onDocumentFocusIn(event: FocusEvent) {
  if (!props.open) return
  const panel = panelEl.value
  if (!panel) return
  const target = event.target
  if (target instanceof Node && panel.contains(target)) return
  if (target instanceof Element && target.closest('[role="dialog"][aria-modal="true"]')) return
  ;(inputEl.value ?? focusables()[0])?.focus()
}

function setupModal() {
  if (modalActive) return
  modalActive = true
  applyInert()
  observeBody()
  lockScroll()
  if (typeof document !== 'undefined') {
    document.addEventListener('focusin', onDocumentFocusIn)
  }
}

function teardownModal() {
  if (!modalActive) return
  modalActive = false
  if (typeof document !== 'undefined') {
    document.removeEventListener('focusin', onDocumentFocusIn)
  }
  bodyObserver?.disconnect()
  bodyObserver = undefined
  restoreInert()
  unlockScroll()
}

function restoreFocus() {
  const target = previousFocus
  previousFocus = null
  if (
    target &&
    typeof document !== 'undefined' &&
    target !== document.body &&
    target.isConnected &&
    typeof target.focus === 'function'
  ) {
    target.focus()
  }
}

async function scrollActiveIntoView() {
  await nextTick()
  const id = activeOptionId.value
  if (!id || typeof document === 'undefined') return
  const element = document.getElementById(id)
  if (element && typeof element.scrollIntoView === 'function') {
    element.scrollIntoView({ block: 'nearest' })
  }
}

function onInput(event: Event) {
  const target = event.target as HTMLInputElement | null
  query.value = target?.value ?? ''
  activeKey.value = enabledOptions.value[0]?.key ?? null
}

function choose(entry: OptionEntry) {
  if (entry.item.disabled) return
  emit('select', entry.item)
  close()
}

function activateOption(entry: OptionEntry) {
  if (entry.item.disabled) return
  activeKey.value = entry.key
}

function moveActive(delta: number) {
  const options = enabledOptions.value
  if (!options.length) return
  const current = options.findIndex((entry) => entry.key === activeKey.value)
  const next =
    current < 0
      ? delta > 0
        ? 0
        : options.length - 1
      : (current + delta + options.length) % options.length
  activeKey.value = options[next]!.key
}

function setActiveByIndex(index: number) {
  const options = enabledOptions.value
  if (!options.length) return
  activeKey.value = index < 0 ? options[options.length - 1]!.key : options[index]!.key
}

function trapTab(event: KeyboardEvent) {
  const items = focusables()
  if (!items.length) {
    event.preventDefault()
    return
  }
  const first = items[0]!
  const last = items[items.length - 1]!
  const current = document.activeElement
  const inside = current instanceof Node && panelEl.value?.contains(current)
  if (event.shiftKey) {
    if (!inside || current === first) {
      event.preventDefault()
      last.focus()
    }
  } else if (!inside || current === last) {
    event.preventDefault()
    first.focus()
  }
}

function onKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      moveActive(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      moveActive(-1)
      break
    case 'Home':
      event.preventDefault()
      setActiveByIndex(0)
      break
    case 'End':
      event.preventDefault()
      setActiveByIndex(-1)
      break
    case 'Enter': {
      const option = activeOption.value
      if (option) {
        event.preventDefault()
        choose(option)
      }
      break
    }
    case 'Escape':
      event.preventDefault()
      close()
      break
    case 'Tab':
      trapTab(event)
      break
  }
}

function close() {
  query.value = ''
  activeKey.value = null
  emit('update:open', false)
}

watch(activeKey, (key) => {
  if (key && props.open) void scrollActiveIntoView()
})

watch(
  () => enabledOptions.value.map((entry) => entry.key).join('\u0001'),
  () => {
    if (!props.open) return
    if (!enabledOptions.value.some((entry) => entry.key === activeKey.value)) {
      activeKey.value = enabledOptions.value[0]?.key ?? null
    }
  },
)

watch(
  () => props.open,
  async (open, wasOpen) => {
    if (open) {
      previousFocus =
        typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      query.value = ''
      activeKey.value = enabledOptions.value[0]?.key ?? null
      await nextTick()
      if (!props.open) return
      setupModal()
      await nextTick()
      const input = inputEl.value ?? focusables()[0]
      input?.focus()
      if (activeKey.value) void scrollActiveIntoView()
    } else {
      query.value = ''
      activeKey.value = null
      if (wasOpen) {
        teardownModal()
        restoreFocus()
      }
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  teardownModal()
  restoreFocus()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="sg-cmd">
      <div v-if="open" ref="overlayEl" class="sg-cmd-layer">
        <div class="sg-cmd-backdrop" aria-hidden="true" @click="close" />
        <div
          ref="panelEl"
          class="sg-cmd-panel"
          role="dialog"
          aria-modal="true"
          :aria-label="ariaLabelText"
          @keydown="onKeydown"
        >
          <div class="sg-cmd-search">
            <span class="sg-cmd-search-icon" aria-hidden="true">
              <Search :size="18" :stroke-width="1.6" />
            </span>
            <input
              ref="inputEl"
              class="sg-cmd-input"
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-autocomplete="list"
              :aria-controls="listboxId"
              :aria-activedescendant="activeOptionId ?? undefined"
              :aria-label="ariaLabelText"
              :placeholder="placeholderText"
              :value="query"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              @input="onInput"
            />
          </div>
          <div
            v-show="hasResults"
            :id="listboxId"
            class="sg-cmd-list"
            role="listbox"
            :aria-label="ariaLabelText"
            @mousedown.prevent
          >
            <div
              v-for="entry in visibleGroups"
              :key="entry.group.id"
              class="sg-cmd-group"
              role="group"
              :aria-labelledby="entry.group.label ? groupLabelId(entry.group) : undefined"
              :aria-label="entry.group.label ? undefined : entry.group.id"
            >
              <div
                v-if="entry.group.label"
                :id="groupLabelId(entry.group)"
                class="sg-cmd-group-label"
              >
                {{ entry.group.label }}
              </div>
              <div
                v-for="option in entry.items"
                :id="option.optionId"
                :key="option.item.id"
                class="sg-cmd-option"
                :class="{ 'is-active': isActive(option) }"
                role="option"
                :data-active="isActive(option) ? 'true' : 'false'"
                :aria-selected="isActive(option) ? 'true' : 'false'"
                :aria-disabled="option.item.disabled ? 'true' : 'false'"
                @click="choose(option)"
                @mouseenter="activateOption(option)"
                @mousemove="activateOption(option)"
              >
                <span v-if="option.item.icon" class="sg-cmd-option-icon" aria-hidden="true">
                  <component :is="option.item.icon" :size="16" :stroke-width="1.6" />
                </span>
                <span class="sg-cmd-option-text">
                  <span class="sg-cmd-option-label">{{ option.item.label }}</span>
                  <span v-if="option.item.description" class="sg-cmd-option-desc">
                    {{ option.item.description }}
                  </span>
                </span>
                <span v-if="option.item.shortcut?.length" class="sg-cmd-option-shortcut">
                  <SgKbd :keys="option.item.shortcut.join('+')" />
                </span>
              </div>
            </div>
          </div>
          <div v-if="!hasResults" class="sg-cmd-empty" role="status">
            <slot name="empty" :query="query">
              <SgEmptyState :title="emptyTextText" :level="3" />
            </slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.sg-cmd-layer {
  position: fixed;
  inset: 0;
  z-index: 1500;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: var(--s8) var(--s3) var(--s3);
}

.sg-cmd-backdrop {
  position: absolute;
  inset: 0;
  background: var(--scrim);
}

.sg-cmd-panel {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  width: min(600px, 100%);
  max-height: min(70vh, 520px);
  overflow: hidden;
  border-radius: var(--r-xl);
  background: var(--sg-overlay-modal);
  color: var(--ink);
  box-shadow: var(--elevation-floating);
  -webkit-backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));
  backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));
}

.sg-cmd-search {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--s3);
  padding: var(--s3) var(--s4);
  border-bottom: 1px solid var(--rule);
}

.sg-cmd-search-icon {
  display: inline-flex;
  flex: none;
  color: var(--ink-3);
}

.sg-cmd-input {
  flex: 1;
  min-width: 0;
  padding: var(--s1) 0;
  border: 0;
  border-radius: var(--r-xs);
  background: transparent;
  color: var(--ink);
  font-size: var(--t-l);
  line-height: var(--lh-ui);
}

.sg-cmd-input::placeholder {
  color: var(--ink-3);
}

.sg-cmd-list {
  flex: 1;
  min-height: 0;
  padding: var(--s2);
  overflow-y: auto;
}

.sg-cmd-group + .sg-cmd-group {
  margin-top: var(--s2);
  padding-top: var(--s2);
  border-top: 1px solid var(--rule-soft);
}

.sg-cmd-group-label {
  padding: var(--s1) var(--s3);
  color: var(--ink-3);
  font-size: var(--t-xs);
  font-weight: var(--w-label);
  line-height: var(--lh-ui);
}

.sg-cmd-option {
  display: flex;
  align-items: center;
  gap: var(--s3);
  padding: var(--sg-option-py) var(--sg-option-px);
  border-radius: var(--r-control);
  color: var(--ink);
  cursor: pointer;
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.sg-cmd-option.is-active {
  background: var(--sg-active);
  box-shadow: var(--sg-press);
}

.sg-cmd-option[aria-disabled='true'] {
  color: var(--ink-disabled);
  cursor: not-allowed;
}

.sg-cmd-option-icon {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: var(--sg-chip-size);
  height: var(--sg-chip-size);
  border-radius: calc(var(--sg-chip-size) * 0.32);
  background: var(--chip);
  color: var(--ink-2);
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.sg-cmd-option.is-active .sg-cmd-option-icon {
  background: var(--ink);
  color: var(--on-ink);
}

.sg-cmd-option-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.sg-cmd-option-label,
.sg-cmd-option-desc {
  overflow: hidden;
  line-height: var(--lh-ui);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sg-cmd-option-label {
  font-size: var(--t-m);
}

.sg-cmd-option.is-active .sg-cmd-option-label {
  font-weight: var(--w-semibold);
}

.sg-cmd-option-desc {
  color: var(--ink-2);
  font-size: var(--t-s);
}

.sg-cmd-option[aria-disabled='true'] .sg-cmd-option-desc {
  color: var(--ink-disabled);
}

.sg-cmd-option-shortcut {
  flex: none;
}

.sg-cmd-empty {
  padding: var(--s3);
}

.sg-cmd-enter-active,
.sg-cmd-leave-active {
  transition: opacity var(--m-base) var(--ease);
}

.sg-cmd-enter-active .sg-cmd-panel,
.sg-cmd-leave-active .sg-cmd-panel {
  transition:
    transform var(--m-base) var(--ease),
    opacity var(--m-base) var(--ease);
}

.sg-cmd-enter-from,
.sg-cmd-leave-to {
  opacity: 0;
}

.sg-cmd-enter-from .sg-cmd-panel,
.sg-cmd-leave-to .sg-cmd-panel {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}

.sg-cmd-leave-active {
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .sg-cmd-enter-active,
  .sg-cmd-leave-active,
  .sg-cmd-enter-active .sg-cmd-panel,
  .sg-cmd-leave-active .sg-cmd-panel {
    transition: none;
  }

  .sg-cmd-enter-from .sg-cmd-panel,
  .sg-cmd-leave-to .sg-cmd-panel {
    opacity: 1;
    transform: none;
  }
}
</style>
