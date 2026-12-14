/*
 * Ambient light: background painted on canvas. Ambiences carry an atmosphere name, not an application
 * entity name: the application maps an ambience to its own context.
 */

type Rgb = readonly [number, number, number]

export interface Ambiance {
  wallTop: string
  wallBottom: string
  sun: Rgb
  sunA: number
  sunX: number
  sunY: number
  sunW: number
  sunH: number
  skew: number
  sky: Rgb
  skyA: number
  bounce: Rgb
  bounceA: number
  leaves: number
  lamp?: boolean
}

export const AMBIANCES = {
  /** Golden afternoon. */
  dore: {
    wallTop: '#f4f2eb',
    wallBottom: '#e4e5de',
    sun: [255, 212, 150],
    sunA: 0.9,
    sunX: 0.04,
    sunY: -0.08,
    sunW: 0.62,
    sunH: 0.78,
    skew: 0.38,
    sky: [150, 184, 178],
    skyA: 0.62,
    bounce: [215, 180, 145],
    bounceA: 0.5,
    leaves: 0.16,
  },
  /** Colder mountain light. */
  montagne: {
    wallTop: '#f0f2ee',
    wallBottom: '#dfe4df',
    sun: [252, 236, 200],
    sunA: 0.72,
    sunX: 0.12,
    sunY: -0.18,
    sunW: 0.48,
    sunH: 0.7,
    skew: 0.18,
    sky: [140, 180, 190],
    skyA: 0.66,
    bounce: [172, 194, 162],
    bounceA: 0.42,
    leaves: 0.07,
  },
  /** Neutral, sand-toned light. */
  neutre: {
    wallTop: '#f5f3ee',
    wallBottom: '#e8e5dd',
    sun: [250, 224, 192],
    sunA: 0.66,
    sunX: 0,
    sunY: -0.04,
    sunW: 0.7,
    sunH: 0.7,
    skew: 0.3,
    sky: [176, 192, 186],
    skyA: 0.44,
    bounce: [215, 182, 148],
    bounceA: 0.58,
    leaves: 0,
  },
} as const satisfies Record<string, Ambiance>

export type AmbianceName = keyof typeof AMBIANCES

/** Warm evening lamp: the single ambience of the dark theme. */
export const EVENING: Ambiance = {
  wallTop: '#1f2522',
  wallBottom: '#151917',
  sun: [120, 148, 172],
  sunA: 0.24,
  sunX: 0.04,
  sunY: -0.08,
  sunW: 0.62,
  sunH: 0.78,
  skew: 0.38,
  sky: [86, 104, 98],
  skyA: 0.25,
  bounce: [226, 164, 96],
  bounceA: 0.26,
  leaves: 0,
  lamp: true,
}

/** The canvas is painted at 20% of the window size, then scaled up by the browser. */
export const PAINT_SCALE = 0.2

/** Park-Miller pseudo-random generator: fixed seed, reproducible drawing. */
export function seeded(seed: number): () => number {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

const rgba = (c: Rgb, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`

export function paintAmbiance(
  canvas: HTMLCanvasElement,
  a: Ambiance,
  width: number,
  height: number,
): void {
  const w = Math.max(64, Math.round(width * PAINT_SCALE))
  const h = Math.max(64, Math.round(height * PAINT_SCALE))
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const canFilter = 'filter' in ctx

  const wall = ctx.createLinearGradient(0, 0, 0, h)
  wall.addColorStop(0, a.wallTop)
  wall.addColorStop(1, a.wallBottom)
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, w, h)

  const sky = ctx.createRadialGradient(w * 1.02, h * 0.12, 0, w * 1.02, h * 0.12, w * 0.62)
  sky.addColorStop(0, rgba(a.sky, a.skyA))
  sky.addColorStop(1, rgba(a.sky, 0))
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  const bounce = ctx.createRadialGradient(w * 0.18, h * 1.05, 0, w * 0.18, h * 1.05, w * 0.55)
  bounce.addColorStop(0, rgba(a.bounce, a.bounceA))
  bounce.addColorStop(1, rgba(a.bounce, 0))
  ctx.fillStyle = bounce
  ctx.fillRect(0, 0, w, h)

  // Projected four-pane window, softened by blur.
  ctx.save()
  if (canFilter) ctx.filter = `blur(${Math.round(w * 0.028)}px)`
  const x0 = w * a.sunX
  const y0 = h * a.sunY
  const paneW = (w * a.sunW) / 2
  const paneH = (h * a.sunH) / 2
  const mullion = w * 0.018
  const skew = a.skew * paneH
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const x = x0 + col * paneW + row * skew
      const y = y0 + row * paneH
      const pane = ctx.createLinearGradient(x, y, x + paneW, y + paneH)
      pane.addColorStop(0, rgba(a.sun, a.sunA))
      pane.addColorStop(1, rgba(a.sun, a.sunA * 0.55))
      ctx.fillStyle = pane
      ctx.beginPath()
      ctx.moveTo(x + mullion / 2, y + mullion / 2)
      ctx.lineTo(x + paneW - mullion / 2, y + mullion / 2)
      ctx.lineTo(x + paneW - mullion / 2 + skew - mullion, y + paneH - mullion / 2)
      ctx.lineTo(x + mullion / 2 + skew - mullion, y + paneH - mullion / 2)
      ctx.closePath()
      ctx.fill()
    }
  }
  if (a.leaves > 0) {
    const rand = seeded(7)
    ctx.fillStyle = `rgba(92, 88, 60, ${a.leaves})`
    for (let i = 0; i < 9; i++) {
      const lx = x0 + paneW * (0.5 + rand() * 1.1) + skew * 0.4
      const ly = y0 + paneH * (0.6 + rand() * 0.9)
      ctx.beginPath()
      ctx.ellipse(
        lx,
        ly,
        w * (0.012 + rand() * 0.018),
        h * (0.05 + rand() * 0.05),
        -0.6 + rand() * 0.9,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
  }
  ctx.restore()

  if (a.lamp) {
    const lamp = ctx.createRadialGradient(w * 0.1, h * 0.92, 0, w * 0.1, h * 0.92, w * 0.42)
    lamp.addColorStop(0, 'rgba(232,170,98,0.30)')
    lamp.addColorStop(1, 'rgba(232,170,98,0)')
    ctx.fillStyle = lamp
    ctx.fillRect(0, 0, w, h)
  }

  const vignette = ctx.createRadialGradient(w * 0.95, h, 0, w * 0.95, h, w * 0.5)
  vignette.addColorStop(0, a.lamp ? 'rgba(0,0,0,0.25)' : 'rgba(41,52,46,0.07)')
  vignette.addColorStop(1, 'rgba(41,52,46,0)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, w, h)
}

/** Grain: 140 × 140 px grey noise, alpha 14/255, overlaid. */
export function grainDataUrl(): string {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 140
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const img = ctx.createImageData(140, 140)
  const rand = seeded(42)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.round(rand() * 255)
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 14
  }
  ctx.putImageData(img, 0, 0)
  return canvas.toDataURL()
}
