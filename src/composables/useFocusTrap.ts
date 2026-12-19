/*
 * Reference-counted modal focus trap, background `inert` coordinator, and body scroll lock.
 * Prevents multiple concurrent overlays (e.g. Sheet + AlertDialog + Toast) from clobbering each other's
 * inert state or body overflow when closing in LIFO order.
 */
import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'

export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export function getFocusableElements(container: HTMLElement | null | undefined): HTMLElement[] {
  if (!container) return []
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return false
    if (el.closest('[inert]') || el.closest('[hidden]')) return false
    if (el.getAttribute('aria-hidden') === 'true') return false
    // In jsdom getClientRects() is empty; only filter by layout visibility when layout metrics exist.
    if (typeof window !== 'undefined') {
      const style = window.getComputedStyle(el)
      if (style.display === 'none' || style.visibility === 'hidden') return false
    }
    return true
  })
}

const activeOverlayStack: HTMLElement[] = []
const inertCounts = new WeakMap<Element, number>()
let savedBodyOverflow: string | null = null
let scrollLockCount = 0

function lockBodyScroll() {
  if (typeof document === 'undefined') return
  if (scrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
  scrollLockCount++
}

function unlockBodyScroll() {
  if (typeof document === 'undefined' || scrollLockCount <= 0) return
  scrollLockCount--
  if (scrollLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow ?? ''
    savedBodyOverflow = null
  }
}

function acquireSiblingInert(overlayRoot: HTMLElement): Element[] {
  if (typeof document === 'undefined') return []
  const affected: Element[] = []
  for (const child of [...document.body.children]) {
    if (child === overlayRoot || child.contains(overlayRoot)) continue
    // Keep live regions / PrimeVue Toast portals readable by screen readers
    if (
      child.classList.contains('p-toast') ||
      child.getAttribute('data-sg-live-portal') === 'true'
    ) {
      continue
    }
    const prev = inertCounts.get(child) ?? 0
    if (prev === 0 && !(child as HTMLElement).inert) {
      ;(child as HTMLElement).inert = true
      affected.push(child)
      inertCounts.set(child, 1)
    } else if (prev > 0) {
      affected.push(child)
      inertCounts.set(child, prev + 1)
    }
  }
  return affected
}

function releaseSiblingInert(affected: Element[]) {
  for (const el of affected) {
    const count = (inertCounts.get(el) ?? 1) - 1
    if (count <= 0) {
      inertCounts.delete(el)
      ;(el as HTMLElement).inert = false
    } else {
      inertCounts.set(el, count)
    }
  }
}

export interface UseFocusTrapOptions {
  open: Ref<boolean>
  container: Ref<HTMLElement | null | undefined>
  initialFocus?: () => HTMLElement | null | undefined
  onEscape?: () => void
  lockScroll?: boolean
  inertSiblings?: boolean
  restoreFocus?: boolean
}

export function useFocusTrap(options: UseFocusTrapOptions) {
  let opener: HTMLElement | null = null
  let inertedElements: Element[] = []
  let active = false

  const isTopOverlay = () => {
    const el = options.container.value
    if (!el || activeOverlayStack.length === 0) return true
    return activeOverlayStack[activeOverlayStack.length - 1] === el
  }

  const onKeydown = (e: KeyboardEvent) => {
    const root = options.container.value
    if (!options.open.value || !root || !isTopOverlay()) return

    if (e.key === 'Escape' && options.onEscape) {
      e.preventDefault()
      e.stopPropagation()
      options.onEscape()
      return
    }

    if (e.key !== 'Tab') return
    const items = getFocusableElements(root)
    if (items.length === 0) {
      e.preventDefault()
      root.focus()
      return
    }
    const first = items[0]!
    const last = items[items.length - 1]!
    const current = document.activeElement as HTMLElement | null
    if (e.shiftKey && (current === first || !root.contains(current))) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && (current === last || !root.contains(current))) {
      e.preventDefault()
      first.focus()
    }
  }

  const activate = async () => {
    if (active || typeof document === 'undefined') return
    active = true
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (options.lockScroll !== false) lockBodyScroll()
    document.addEventListener('keydown', onKeydown)

    await nextTick()
    const root = options.container.value
    if (!root || !options.open.value) return
    activeOverlayStack.push(root)
    if (options.inertSiblings !== false) {
      inertedElements = acquireSiblingInert(root)
    }
    const preferred = options.initialFocus?.()
    if (preferred) {
      preferred.focus()
    } else {
      const items = getFocusableElements(root)
      ;(items[0] ?? root).focus()
    }
  }

  const deactivate = (shouldRestore = options.restoreFocus !== false) => {
    if (!active) return
    active = false
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', onKeydown)
    }
    const root = options.container.value
    if (root) {
      const idx = activeOverlayStack.lastIndexOf(root)
      if (idx >= 0) activeOverlayStack.splice(idx, 1)
    }
    releaseSiblingInert(inertedElements)
    inertedElements = []
    if (options.lockScroll !== false) unlockBodyScroll()

    if (shouldRestore && opener && opener.isConnected) {
      const target = opener
      opener = null
      nextTick(() => target.focus())
    } else {
      opener = null
    }
  }

  watch(
    options.open,
    (isOpen) => {
      if (isOpen) void activate()
      else deactivate(true)
    },
    { immediate: true },
  )

  onBeforeUnmount(() => deactivate(false))

  return { activate, deactivate }
}
