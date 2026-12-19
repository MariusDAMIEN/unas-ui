/*
 * Unas Charts — pure geometry helpers (no DOM). Unit-tested independently of the components.
 */

/** "Nice" axis ticks covering [min, max] (1, 2, 2.5, 5 × 10ⁿ steps). */
export function niceTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0]
  if (min === max) {
    if (min === 0) return [0, 1]
    const pad = Math.abs(min) * 0.5
    // Two steps around a flat series puts its own value on the middle tick.
    return niceTicks(min - pad, max + pad, 2)
  }
  const span = max - min
  const raw = span / Math.max(1, count)
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)))
  const residual = raw / magnitude
  const step =
    (residual > 5 ? 10 : residual > 2.5 ? 5 : residual > 2 ? 2.5 : residual > 1 ? 2 : 1) * magnitude
  const start = Math.floor(min / step) * step
  const end = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = start; v <= end + step / 2; v += step) ticks.push(Math.round(v / step) * step)
  return ticks
}

export interface Point {
  x: number
  y: number
}

/** Splits a series into runs of consecutive defined values (gaps for null / non-finite). */
export function segments(points: (Point | null)[]): Point[][] {
  const runs: Point[][] = []
  let run: Point[] = []
  for (const p of points) {
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) run.push(p)
    else if (run.length) {
      runs.push(run)
      run = []
    }
  }
  if (run.length) runs.push(run)
  return runs
}

const f = (n: number) => Math.round(n * 100) / 100

/** Straight polyline path. */
export function linearPath(points: Point[]): string {
  return points.map((p, i) => `${i ? 'L' : 'M'}${f(p.x)},${f(p.y)}`).join('')
}

/**
 * Monotone cubic interpolation (Fritsch–Carlson): smooth, never overshoots the data — a curve that does not
 * invent peaks or dips between samples.
 */
export function monotonePath(points: Point[]): string {
  const n = points.length
  if (n < 3) return linearPath(points)
  const dx: number[] = []
  const slope: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1]!.x - points[i]!.x
    slope[i] = (points[i + 1]!.y - points[i]!.y) / (dx[i] || 1)
  }
  const m: number[] = [slope[0]!]
  for (let i = 1; i < n - 1; i++) {
    m[i] = slope[i - 1]! * slope[i]! <= 0 ? 0 : (slope[i - 1]! + slope[i]!) / 2
  }
  m[n - 1] = slope[n - 2]!
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0
      m[i + 1] = 0
      continue
    }
    const a = m[i]! / slope[i]!
    const b = m[i + 1]! / slope[i]!
    const h = a * a + b * b
    if (h > 9) {
      const t = 3 / Math.sqrt(h)
      m[i] = t * a * slope[i]!
      m[i + 1] = t * b * slope[i]!
    }
  }
  let d = `M${f(points[0]!.x)},${f(points[0]!.y)}`
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i]!
    const p1 = points[i + 1]!
    const h = dx[i]! / 3
    d += `C${f(p0.x + h)},${f(p0.y + m[i]! * h)},${f(p1.x - h)},${f(p1.y - m[i + 1]! * h)},${f(p1.x)},${f(p1.y)}`
  }
  return d
}

/** Closes a line path down to a baseline to form an area. */
export function areaPath(line: string, points: Point[], baseline: number): string {
  if (!points.length) return ''
  const first = points[0]!
  const last = points[points.length - 1]!
  return `${line}L${f(last.x)},${f(baseline)}L${f(first.x)},${f(baseline)}Z`
}

export type ValueFormat = Intl.NumberFormatOptions | ((value: number) => string)

/** Builds a formatter from Intl options or a function. */
export function makeFormatter(
  format: ValueFormat | undefined,
  locale?: string,
): (v: number) => string {
  if (typeof format === 'function') return format
  const nf = new Intl.NumberFormat(locale, format ?? { maximumFractionDigits: 2 })
  return (v) => nf.format(v)
}

/** Default categorical colour token for series `i`. */
export function seriesColor(index: number, color?: string): string {
  return color ?? `var(--chart-${(index % 6) + 1})`
}
