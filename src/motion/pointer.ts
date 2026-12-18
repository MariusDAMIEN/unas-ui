/*
 * Pointer-driven interactions: glass light, magnetic pull and 3D tilt.
 *
 * Performance contract:
 * - listeners are attached to the element itself (not window), passive, and only when the primary pointer is fine;
 * - pointer events are coalesced into one `requestAnimationFrame` write per frame;
 * - the bounding box is read once on pointerenter (and on resize while hovered), never on every move;
 * - writes are CSS custom properties / transforms only (no layout);
 * - everything is torn down on unmount; under the static profile the effect resets and stays inert.
 */
import type { Directive } from 'vue'
import { finePointer, motionAllowed } from './preferences'

interface PointerController {
  destroy(): void
  update(options: unknown): void
}

type Handler = (state: {
  x: number
  y: number
  /** Pointer position normalised to -1…1 from the element centre. */
  nx: number
  ny: number
  rect: DOMRect
}) => void

function createPointerTracker(
  el: HTMLElement,
  onMove: Handler,
  onLeave: () => void,
  onEnter?: () => void,
): () => void {
  let rect: DOMRect | null = null
  let frame = 0
  let lastEvent: PointerEvent | null = null

  const flush = () => {
    frame = 0
    if (!lastEvent || !rect) return
    const x = lastEvent.clientX - rect.left
    const y = lastEvent.clientY - rect.top
    onMove({
      x,
      y,
      nx: rect.width ? (x / rect.width) * 2 - 1 : 0,
      ny: rect.height ? (y / rect.height) * 2 - 1 : 0,
      rect,
    })
  }
  const enter = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || !motionAllowed()) return
    rect = el.getBoundingClientRect()
    window.addEventListener('scroll', refresh, { passive: true, capture: true })
    window.addEventListener('resize', refresh, { passive: true })
    onEnter?.()
    move(event)
  }
  const move = (event: PointerEvent) => {
    if (!rect || event.pointerType === 'touch') return
    lastEvent = event
    if (!frame) frame = requestAnimationFrame(flush)
  }
  const leave = () => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    rect = null
    lastEvent = null
    window.removeEventListener('scroll', refresh, { capture: true })
    window.removeEventListener('resize', refresh)
    onLeave()
  }
  // Hoisted so `enter`/`leave` can reference it; only attached while the pointer is over the element.
  function refresh() {
    if (rect) rect = el.getBoundingClientRect()
  }
  el.addEventListener('pointerenter', enter, { passive: true })
  el.addEventListener('pointermove', move, { passive: true })
  el.addEventListener('pointerleave', leave, { passive: true })
  return () => {
    leave()
    el.removeEventListener('pointerenter', enter)
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerleave', leave)
  }
}

function canTrack(): boolean {
  return (
    typeof window !== 'undefined' && typeof requestAnimationFrame === 'function' && finePointer()
  )
}

/* ------------------------------------------------------------------ glass light */

export interface GlassLightOptions {
  /** Disable without removing the directive. */
  disabled?: boolean
}

/**
 * Feeds `--glass-px`, `--glass-py` (percent) and `--glass-hover` (0/1) to a surface. Pairs with
 * `.sg-mat--reactive` and with any custom CSS that reads those properties.
 */
export function bindGlassLight(
  el: HTMLElement,
  options: GlassLightOptions = {},
): PointerController {
  let disabled = !!options.disabled
  let stop: (() => void) | undefined
  const start = () => {
    if (disabled || !canTrack()) return
    stop = createPointerTracker(
      el,
      ({ x, y, rect }) => {
        el.style.setProperty('--glass-px', `${((x / rect.width) * 100).toFixed(2)}%`)
        el.style.setProperty('--glass-py', `${((y / rect.height) * 100).toFixed(2)}%`)
      },
      () => el.style.setProperty('--glass-hover', '0'),
      () => el.style.setProperty('--glass-hover', '1'),
    )
  }
  start()
  return {
    destroy() {
      stop?.()
      stop = undefined
      el.style.removeProperty('--glass-hover')
    },
    update(next) {
      const nextDisabled = !!(next as GlassLightOptions | undefined)?.disabled
      if (nextDisabled === disabled) return
      disabled = nextDisabled
      this.destroy()
      start()
    },
  }
}

/* ------------------------------------------------------------------ magnetic */

export interface MagneticOptions {
  /** Maximum displacement in px at the `subtle` profile. Default 6. */
  strength?: number
  disabled?: boolean
}

/** The element is gently pulled towards the pointer and springs back on leave. */
export function bindMagnetic(el: HTMLElement, options: MagneticOptions = {}): PointerController {
  let strength = options.strength ?? 6
  let disabled = !!options.disabled
  let stop: (() => void) | undefined
  const start = () => {
    if (disabled || !canTrack()) return
    el.style.transition = 'translate var(--spring-gentle-duration) var(--spring-gentle)'
    stop = createPointerTracker(
      el,
      ({ nx, ny }) => {
        el.style.transition = 'translate 90ms linear'
        el.style.translate = `${(nx * strength).toFixed(2)}px ${(ny * strength).toFixed(2)}px`
      },
      () => {
        el.style.transition = 'translate var(--spring-bouncy-duration) var(--spring-bouncy)'
        el.style.translate = ''
      },
    )
  }
  start()
  return {
    destroy() {
      stop?.()
      stop = undefined
      el.style.translate = ''
      el.style.transition = ''
    },
    update(next) {
      const o = (next ?? {}) as MagneticOptions
      strength = o.strength ?? 6
      if (!!o.disabled !== disabled) {
        disabled = !!o.disabled
        this.destroy()
        start()
      }
    },
  }
}

/* ------------------------------------------------------------------ tilt */

export interface TiltOptions {
  /** Maximum rotation in degrees. Default 6. */
  max?: number
  /** Perspective in px. Default 900. */
  perspective?: number
  /** Also drive the glass light (`--glass-px/py/hover`). Default true. */
  light?: boolean
  disabled?: boolean
}

/** Subtle 3D tilt towards the pointer; resets with a spring. Also feeds the glass light by default. */
export function bindTilt(el: HTMLElement, options: TiltOptions = {}): PointerController {
  let max = options.max ?? 6
  let perspective = options.perspective ?? 900
  const light = options.light ?? true
  let disabled = !!options.disabled
  let stop: (() => void) | undefined
  const start = () => {
    if (disabled || !canTrack()) return
    stop = createPointerTracker(
      el,
      ({ nx, ny, x, y, rect }) => {
        el.style.transition = 'transform 120ms linear'
        el.style.transform = `perspective(${perspective}px) rotateX(${(-ny * max).toFixed(2)}deg) rotateY(${(nx * max).toFixed(2)}deg)`
        if (light) {
          el.style.setProperty('--glass-px', `${((x / rect.width) * 100).toFixed(2)}%`)
          el.style.setProperty('--glass-py', `${((y / rect.height) * 100).toFixed(2)}%`)
        }
      },
      () => {
        el.style.transition = 'transform var(--spring-gentle-duration) var(--spring-gentle)'
        el.style.transform = ''
        if (light) el.style.setProperty('--glass-hover', '0')
      },
      () => {
        if (light) el.style.setProperty('--glass-hover', '1')
      },
    )
  }
  start()
  return {
    destroy() {
      stop?.()
      stop = undefined
      el.style.transform = ''
      el.style.transition = ''
    },
    update(next) {
      const o = (next ?? {}) as TiltOptions
      max = o.max ?? 6
      perspective = o.perspective ?? 900
      if (!!o.disabled !== disabled) {
        disabled = !!o.disabled
        this.destroy()
        start()
      }
    },
  }
}

/* ------------------------------------------------------------------ directives */

const CONTROLLER = Symbol('unas-pointer-controller')
type WithController = HTMLElement & { [CONTROLLER]?: PointerController }

function directive<T>(
  bind: (el: HTMLElement, options?: T) => PointerController,
): Directive<HTMLElement, T | undefined> {
  return {
    mounted(el, binding) {
      ;(el as WithController)[CONTROLLER] = bind(el, binding.value ?? undefined)
    },
    updated(el, binding) {
      ;(el as WithController)[CONTROLLER]?.update(binding.value)
    },
    beforeUnmount(el) {
      ;(el as WithController)[CONTROLLER]?.destroy()
      delete (el as WithController)[CONTROLLER]
    },
    getSSRProps: () => ({}),
  }
}

/** `v-glass-light` — pointer-following specular light for `.sg-mat--reactive` surfaces. */
export const vGlassLight = directive<GlassLightOptions>(bindGlassLight)
/** `v-magnetic` — magnetic pull towards the pointer (buttons, dock items). */
export const vMagnetic = directive<MagneticOptions>(bindMagnetic)
/** `v-tilt` — subtle 3D tilt with optional glass light. */
export const vTilt = directive<TiltOptions>(bindTilt)
