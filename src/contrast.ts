// WCAG 2.x contrast: simple CSS colors (#rgb, #rgba, #rrggbb, #rrggbbaa, rgb(), rgba(), percentages included)
// and alpha composition.

export interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

export function parseColor(value: string): Rgba {
  const v = value.trim().toLowerCase()
  const hex = /^#([0-9a-f]{3,8})$/.exec(v)
  if (hex) {
    let h = hex[1]!
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('')
    if (h.length !== 6 && h.length !== 8) throw new Error(`Unreadable color: ${value}`)
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16)
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 }
  }
  const fn = /^rgba?\(([^)]+)\)$/.exec(v)
  if (fn) {
    const parts = fn[1]!.split(/[\s,/]+/).filter(Boolean)
    if (parts.length < 3 || parts.length > 4) throw new Error(`Unreadable color: ${value}`)
    // Canaux : 0–255 ou pourcentage de 255 ; alpha : 0–1 ou pourcentage (CSS Color 4).
    const channel = (p: string) => (p.endsWith('%') ? (parseFloat(p) * 255) / 100 : parseFloat(p))
    const alpha = (p: string) => (p.endsWith('%') ? parseFloat(p) / 100 : parseFloat(p))
    const [r, g, b] = parts.slice(0, 3).map(channel) as [number, number, number]
    const a = parts[3] === undefined ? 1 : alpha(parts[3])
    if ([r, g, b, a].some((c) => Number.isNaN(c))) throw new Error(`Unreadable color: ${value}`)
    const clamp = (c: number, max: number) => Math.min(max, Math.max(0, c))
    return { r: clamp(r, 255), g: clamp(g, 255), b: clamp(b, 255), a: clamp(a, 1) }
  }
  throw new Error(`Unreadable color: ${value}`)
}

/** Places `top` over `bottom` (assumed opaque after composition). */
export function composite(top: Rgba, bottom: Rgba): Rgba {
  const a = top.a + bottom.a * (1 - top.a)
  if (a === 0) return { r: 0, g: 0, b: 0, a: 0 }
  const mix = (t: number, b: number) => (t * top.a + b * bottom.a * (1 - top.a)) / a
  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b), a }
}

/** Flattens a stack of layers, from the lowest (opaque) to the highest. */
export function flatten(layers: string[]): Rgba {
  const [base, ...rest] = layers.map(parseColor)
  if (!base) throw new Error('No layer')
  return rest.reduce((acc, layer) => composite(layer, acc), base)
}

function channel(c: number): number {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function luminance(c: Rgba): number {
  return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b)
}

/** Contrast ratio; a semi-transparent foreground is composited over the background. */
export function contrastRatio(foreground: Rgba | string, background: Rgba | string): number {
  const bg = typeof background === 'string' ? parseColor(background) : background
  const fgRaw = typeof foreground === 'string' ? parseColor(foreground) : foreground
  const fg = fgRaw.a < 1 ? composite(fgRaw, bg) : fgRaw
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** WCAG 2.2 AA thresholds: 4.5 for body text, 3 for large text and graphical elements. */
export const AA_TEXT = 4.5
export const AA_LARGE = 3
