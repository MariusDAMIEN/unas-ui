/*
 * Viewport collision-aware floating positioner for teleported tooltips, popovers, hover cards, and menus.
 * Never clips inside `overflow: hidden` or `overflow: auto` scroll containers.
 */
import { nextTick, onBeforeUnmount, ref, watch, type Ref } from 'vue'

export type OverlayPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface OverlayCoords {
  top: number
  left: number
  actualPlacement: OverlayPlacement
}

export function computeOverlayPosition(
  anchorRect: DOMRect,
  floatingRect: DOMRect,
  placement: OverlayPlacement = 'top',
  offset = 8,
  viewportPadding = 8,
): OverlayCoords {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800

  let actual = placement
  if (placement === 'top' && anchorRect.top - floatingRect.height - offset < viewportPadding) {
    if (vh - anchorRect.bottom >= anchorRect.top) actual = 'bottom'
  } else if (
    placement === 'bottom' &&
    anchorRect.bottom + floatingRect.height + offset > vh - viewportPadding
  ) {
    if (anchorRect.top > vh - anchorRect.bottom) actual = 'top'
  } else if (
    placement === 'left' &&
    anchorRect.left - floatingRect.width - offset < viewportPadding
  ) {
    if (vw - anchorRect.right >= anchorRect.left) actual = 'right'
  } else if (
    placement === 'right' &&
    anchorRect.right + floatingRect.width + offset > vw - viewportPadding
  ) {
    if (anchorRect.left > vw - anchorRect.right) actual = 'left'
  }

  let top = 0
  let left = 0

  if (actual === 'top') {
    top = anchorRect.top - floatingRect.height - offset
    left = anchorRect.left + anchorRect.width / 2 - floatingRect.width / 2
  } else if (actual === 'bottom') {
    top = anchorRect.bottom + offset
    left = anchorRect.left + anchorRect.width / 2 - floatingRect.width / 2
  } else if (actual === 'left') {
    top = anchorRect.top + anchorRect.height / 2 - floatingRect.height / 2
    left = anchorRect.left - floatingRect.width - offset
  } else {
    top = anchorRect.top + anchorRect.height / 2 - floatingRect.height / 2
    left = anchorRect.right + offset
  }

  const maxLeft = Math.max(viewportPadding, vw - floatingRect.width - viewportPadding)
  const maxTop = Math.max(viewportPadding, vh - floatingRect.height - viewportPadding)

  return {
    top: Math.round(Math.min(maxTop, Math.max(viewportPadding, top))),
    left: Math.round(Math.min(maxLeft, Math.max(viewportPadding, left))),
    actualPlacement: actual,
  }
}

export function useOverlayPosition(options: {
  open: Ref<boolean>
  anchor: Ref<HTMLElement | null | undefined>
  floating: Ref<HTMLElement | null | undefined>
  placement?: Ref<OverlayPlacement> | OverlayPlacement
  offset?: number
}) {
  const coords = ref<OverlayCoords>({ top: 0, left: 0, actualPlacement: 'top' })
  const positioned = ref(false)

  const update = () => {
    const anchorEl = options.anchor.value
    const floatingEl = options.floating.value
    if (!anchorEl || !floatingEl) return
    const placement =
      typeof options.placement === 'string'
        ? options.placement
        : (options.placement?.value ?? 'top')
    coords.value = computeOverlayPosition(
      anchorEl.getBoundingClientRect(),
      floatingEl.getBoundingClientRect(),
      placement,
      options.offset ?? 8,
    )
    positioned.value = true
  }

  const attachListeners = () => {
    if (typeof window === 'undefined') return
    window.addEventListener('resize', update, { passive: true })
    window.addEventListener('scroll', update, { capture: true, passive: true })
  }

  const detachListeners = () => {
    if (typeof window === 'undefined') return
    window.removeEventListener('resize', update)
    window.removeEventListener('scroll', update, true)
  }

  watch(
    options.open,
    async (isOpen) => {
      if (isOpen) {
        positioned.value = false
        await nextTick()
        update()
        attachListeners()
      } else {
        positioned.value = false
        detachListeners()
      }
    },
    { immediate: true },
  )

  onBeforeUnmount(() => detachListeners())

  return { coords, positioned, update }
}
