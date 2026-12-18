/*
 * Unas Motion — preference resolution shared by CSS, JavaScript, SVG, Canvas and WebGL animations.
 *
 * Order of precedence: Soft Glass runtime (if installed) → root classes set by the runtime → the
 * `prefers-reduced-motion` media query. Every animation in Unas UI asks `motionAllowed()` (imperative, per
 * event) or `useReducedMotion()` (reactive) before moving anything.
 */
import { computed, onScopeDispose, ref, type ComputedRef } from 'vue'
import { useOptionalSoftGlass, type MotionProfile } from '../softglass'

/** Duration multiplier per profile (mirrors `--motion-scale`). */
export const MOTION_SCALE: Record<MotionProfile, number> = {
  static: 0,
  subtle: 1,
  expressive: 1.25,
  immersive: 1.5,
}

/** Amplitude multiplier per profile (mirrors `--motion-distance-scale`). */
export const MOTION_DISTANCE_SCALE: Record<MotionProfile, number> = {
  static: 0,
  subtle: 1,
  expressive: 1.6,
  immersive: 2.4,
}

function rootElement(): HTMLElement | null {
  return typeof document === 'undefined' ? null : document.documentElement
}

function mediaReduce(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Profile read from the DOM: works without the Vue runtime (directives, effects, plain scripts). */
export function currentMotionProfile(): MotionProfile {
  const root = rootElement()
  if (root) {
    if (root.classList.contains('sg-reduce-motion') || root.classList.contains('sg-motion-static'))
      return 'static'
    if (root.classList.contains('sg-motion-immersive')) return 'immersive'
    if (root.classList.contains('sg-motion-expressive')) return 'expressive'
    if (root.classList.contains('sg-motion-subtle')) return 'subtle'
    if (root.classList.contains('sg-motion-forced')) return 'subtle'
  }
  return mediaReduce() ? 'static' : 'subtle'
}

/** Imperative check, cheap enough to call on every pointer event. */
export function motionAllowed(): boolean {
  return currentMotionProfile() !== 'static'
}

/** Whether the primary pointer is fine (mouse, trackpad, pen); pointer-driven effects are skipped otherwise. */
export function finePointer(): boolean {
  return (
    typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches
  )
}

/**
 * Reactive effective motion profile. Uses the Soft Glass runtime when installed, otherwise follows
 * `prefers-reduced-motion` live. SSR: `subtle` (no animation runs on the server anyway).
 */
export function useMotionProfile(): ComputedRef<MotionProfile> {
  const glass = useOptionalSoftGlass()
  if (glass) return computed(() => glass.motionProfile.value)
  const reduce = ref(false)
  if (typeof matchMedia === 'function') {
    const mql = matchMedia('(prefers-reduced-motion: reduce)')
    reduce.value = mql.matches
    const onChange = (event: MediaQueryListEvent) => (reduce.value = event.matches)
    mql.addEventListener('change', onChange)
    onScopeDispose(() => mql.removeEventListener('change', onChange))
  }
  // Root classes (set by a host without the Vue runtime, or by SSR markup) are honoured as well.
  return computed(() => (reduce.value ? 'static' : currentMotionProfile()))
}

/** `true` when animations must not run (reduced motion or the static profile). */
export function useReducedMotion(): ComputedRef<boolean> {
  const profile = useMotionProfile()
  return computed(() => profile.value === 'static')
}
