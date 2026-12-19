/*
 * Unas Motion — physical springs without a runtime animation engine.
 *
 * A spring is solved analytically (damped harmonic oscillator, unit mass, from 0 to 1 at rest) and sampled into a
 * CSS `linear()` easing plus the duration needed to settle. The result runs natively in CSS transitions and in the
 * Web Animations API, is GPU-friendly, interruptible like any transition and costs nothing per frame in JavaScript.
 *
 * Limitation (documented): a `linear()` spring is time-based. It reproduces the spring curve exactly but does not
 * carry velocity across interruptions the way a per-frame physics integrator does.
 */

export interface SpringConfig {
  /** Stiffness k (N/m). Higher = faster. Typical 80–600. */
  stiffness: number
  /** Damping c (N·s/m). Lower = more bounce. Typical 8–40. */
  damping: number
  /** Mass m (kg), 1 by default. */
  mass?: number
  /** Initial velocity in units of distance per second (positive = towards the target). */
  velocity?: number
}

export interface SpringEasing {
  /** CSS `linear()` easing reproducing the spring. */
  easing: string
  /** Settle duration in milliseconds (rounded to 10 ms). */
  duration: number
  /** Peak overshoot above the target, 0 when critically or over-damped. */
  overshoot: number
  /** Damping ratio ζ (< 1 bounces, 1 is critical, > 1 is over-damped). */
  dampingRatio: number
}

/** Named presets. Each maps to a `--spring-<name>` / `--spring-<name>-duration` token pair. */
export const SPRINGS = {
  /** Quick, no visible bounce: toggles, menus, press feedback. */
  snappy: { stiffness: 420, damping: 38 },
  /** Calm settle: panels, cards, layout changes. The default for `subtle`. */
  gentle: { stiffness: 170, damping: 24 },
  /** Light bounce: confirmations, expressive entrances. */
  bouncy: { stiffness: 260, damping: 15 },
  /** Slow, fluid, slightly elastic: liquid glass, immersive transitions. */
  liquid: { stiffness: 110, damping: 13 },
} as const satisfies Record<string, SpringConfig>

export type SpringName = keyof typeof SPRINGS

/** Position (0 → 1) of the spring at time `t` seconds. */
export function springPosition(config: SpringConfig, t: number): number {
  const m = config.mass ?? 1
  const k = config.stiffness
  const c = config.damping
  const v0 = config.velocity ?? 0
  const w0 = Math.sqrt(k / m)
  const zeta = c / (2 * Math.sqrt(k * m))
  // Displacement from the target: starts at -1 (position 0), returns position = 1 + x(t).
  const x0 = -1
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta)
    const env = Math.exp(-zeta * w0 * t)
    return 1 + env * (x0 * Math.cos(wd * t) + ((v0 + zeta * w0 * x0) / wd) * Math.sin(wd * t))
  }
  if (zeta === 1) {
    return 1 + Math.exp(-w0 * t) * (x0 + (v0 + w0 * x0) * t)
  }
  const s = Math.sqrt(zeta * zeta - 1)
  const r1 = -w0 * (zeta - s)
  const r2 = -w0 * (zeta + s)
  const a = (v0 - r2 * x0) / (r1 - r2)
  const b = x0 - a
  return 1 + a * Math.exp(r1 * t) + b * Math.exp(r2 * t)
}

/** Time in seconds after which the spring stays within `precision` of its target. */
export function springSettleTime(config: SpringConfig, precision = 0.001): number {
  const step = 1 / 600
  const limit = 10
  let last = 0
  for (let t = 0; t <= limit; t += step) {
    if (Math.abs(1 - springPosition(config, t)) > precision) last = t
  }
  return Math.min(limit, last + step)
}

const cache = new Map<string, SpringEasing>()

/** Samples a spring into a CSS `linear()` easing and its settle duration. Results are memoised. */
export function springEasing(config: SpringConfig, samples = 48): SpringEasing {
  const key = `${config.stiffness}|${config.damping}|${config.mass ?? 1}|${config.velocity ?? 0}|${samples}`
  const hit = cache.get(key)
  if (hit) return hit
  const settle = springSettleTime(config)
  const points: string[] = []
  let peak = 1
  for (let i = 0; i <= samples; i++) {
    const p = i === samples ? 1 : springPosition(config, (settle * i) / samples)
    peak = Math.max(peak, p)
    points.push(String(Math.round(p * 1000) / 1000))
  }
  const m = config.mass ?? 1
  const result: SpringEasing = {
    easing: `linear(${points.join(', ')})`,
    duration: Math.round((settle * 1000) / 10) * 10,
    overshoot: Math.round((peak - 1) * 1000) / 1000,
    dampingRatio: config.damping / (2 * Math.sqrt(config.stiffness * m)),
  }
  cache.set(key, result)
  return result
}

/** Resolves a preset name or a config. */
export function resolveSpring(spring: SpringName | SpringConfig): SpringEasing {
  return springEasing(typeof spring === 'string' ? SPRINGS[spring] : spring)
}

let linearSupport: boolean | undefined
/** Whether the browser supports CSS `linear()` easings (Chrome 113, Safari 17.2, Firefox 112). */
export function supportsLinearEasing(): boolean {
  if (linearSupport !== undefined) return linearSupport
  linearSupport =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('transition-timing-function', 'linear(0, 1)')
  return linearSupport
}

/** Cubic fallback approximating each preset where `linear()` is unavailable. */
export const SPRING_FALLBACKS: Record<SpringName, string> = {
  snappy: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
  gentle: 'cubic-bezier(0.22, 1, 0.36, 1)',
  bouncy: 'cubic-bezier(0.3, 1.35, 0.45, 1)',
  liquid: 'cubic-bezier(0.25, 1.25, 0.4, 1)',
}

/** CSS declarations for the spring tokens (used by the token sheet and verified by tests). */
export function springTokenDeclarations(): string[] {
  return (Object.keys(SPRINGS) as SpringName[]).flatMap((name) => {
    const { easing, duration } = springEasing(SPRINGS[name])
    return [`--spring-${name}: ${easing};`, `--spring-${name}-duration: ${duration}ms;`]
  })
}
