/*
 * Unas Motion — thin, typed layer over the Web Animations API.
 *
 * - durations scale with the motion profile;
 * - under the static profile / reduced motion the animation jumps to its final keyframe (still returns a real,
 *   already-finished Animation so callers can `await animation.finished`);
 * - springs come from `spring.ts` (exact `linear()` easing where supported, cubic fallback otherwise);
 * - every animation started inside a Vue effect scope can be cancelled with `useAnimations().cancelAll()` or is
 *   cancelled automatically when the scope is disposed (component unmount).
 */
import { getCurrentScope, onScopeDispose } from 'vue'
import { currentMotionProfile, MOTION_SCALE } from './preferences'
import {
  resolveSpring,
  SPRING_FALLBACKS,
  supportsLinearEasing,
  type SpringConfig,
  type SpringName,
} from './spring'

export interface AnimateOptions {
  /** Duration in ms at the `subtle` profile. Ignored when `spring` is given (the spring sets its own). */
  duration?: number
  delay?: number
  easing?: string
  /** Physical spring preset or configuration. */
  spring?: SpringName | SpringConfig
  fill?: FillMode
  /** Animate even under the static profile (use only for non-motion feedback such as opacity flashes). */
  force?: boolean
}

function resolveTiming(options: AnimateOptions): { duration: number; easing: string } {
  if (options.spring) {
    const spring = resolveSpring(options.spring)
    const fallback =
      typeof options.spring === 'string'
        ? SPRING_FALLBACKS[options.spring]
        : SPRING_FALLBACKS.gentle
    return { duration: spring.duration, easing: supportsLinearEasing() ? spring.easing : fallback }
  }
  return {
    duration: options.duration ?? 200,
    easing: options.easing ?? 'cubic-bezier(0.22, 1, 0.36, 1)',
  }
}

/** Starts a Web Animation honouring the motion profile. Returns `null` where WAAPI is unavailable (SSR/jsdom). */
export function animate(
  el: Element,
  keyframes: Keyframe[] | PropertyIndexedKeyframes,
  options: AnimateOptions = {},
): Animation | null {
  if (typeof (el as HTMLElement).animate !== 'function') return null
  const profile = currentMotionProfile()
  const scale = options.force ? Math.max(MOTION_SCALE[profile], 1) : MOTION_SCALE[profile]
  const timing = resolveTiming(options)
  const animation = el.animate(keyframes, {
    duration: timing.duration * scale,
    delay: (options.delay ?? 0) * scale,
    easing: timing.easing,
    fill: options.fill ?? 'both',
  })
  if (scale === 0) animation.finish()
  track(animation)
  return animation
}

const scopeAnimations = new WeakMap<object, Set<Animation>>()

function track(animation: Animation) {
  const scope = getCurrentScope()
  if (!scope) return
  let set = scopeAnimations.get(scope)
  if (!set) {
    const created = new Set<Animation>()
    set = created
    scopeAnimations.set(scope, created)
    onScopeDispose(() => {
      created.forEach((a) => a.cancel())
      created.clear()
    })
  }
  set.add(animation)
  const release = () => set!.delete(animation)
  animation.addEventListener('finish', release)
  animation.addEventListener('cancel', release)
}

/**
 * Commits the current animated styles inline and cancels the animation, so a new animation can start from the
 * exact on-screen position (interruptible, reversible transitions).
 */
export function interrupt(animation: Animation | null | undefined): void {
  if (!animation || animation.playState === 'finished' || animation.playState === 'idle') return
  try {
    animation.commitStyles()
  } catch {
    // Element not rendered: nothing to commit.
  }
  animation.cancel()
}
