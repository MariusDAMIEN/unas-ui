<script setup lang="ts">
// Constellation / particle field on a 2D canvas: slowly drifting points, linked when close, gently repelled by
// the pointer. Decorative (aria-hidden).
//
// Resource contract:
// - the requestAnimationFrame loop runs ONLY while the canvas is in the viewport, the tab is visible and motion is
//   allowed; otherwise a single static frame is drawn;
// - devicePixelRatio is capped (default 2) and the particle count scales with area and motion profile;
// - all typed arrays are allocated once per resize (no per-frame allocation);
// - ResizeObserver, IntersectionObserver subscription, listeners and the frame are released on unmount;
// - colours are read from the theme (`--ink`, `--now`) and refreshed when the theme changes.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { observeIntersection, usePageVisible } from '../motion/observers'
import { finePointer, useMotionProfile } from '../motion/preferences'
import { useOptionalSoftGlass } from '../softglass'

const props = withDefaults(
  defineProps<{
    /** Particles per 10 000 px² at the subtle profile. */
    density?: number
    /** Hard cap on particles. */
    max?: number
    /** Link distance in CSS px (0 disables links). */
    linkDistance?: number
    /** Pointer repulsion radius in CSS px (0 disables). */
    pointerRadius?: number
    /** Drift speed in CSS px per second. */
    speed?: number
    maxDpr?: number
  }>(),
  { density: 0.9, max: 140, linkDistance: 110, pointerRadius: 120, speed: 12, maxDpr: 2 },
)

const PROFILE_FACTOR = { static: 0.6, subtle: 1, expressive: 1.25, immersive: 1.5 } as const

const canvas = ref<HTMLCanvasElement | null>(null)
const profile = useMotionProfile()
const pageVisible = usePageVisible()
const glass = useOptionalSoftGlass()
const inView = ref(false)

let ctx: CanvasRenderingContext2D | null = null
let width = 0
let height = 0
let dpr = 1
let count = 0
let xs = new Float32Array(0)
let ys = new Float32Array(0)
let vxs = new Float32Array(0)
let vys = new Float32Array(0)
let frame = 0
let last = 0
let pointerX = -1e6
let pointerY = -1e6
let inkRgb = '37 47 42'
let accentRgb = '79 104 88'
// Styles are built once per theme change, never per frame.
let lineStyle = 'rgb(37 47 42)'
let dotStyle = 'rgb(37 47 42 / 0.45)'
let accentStyle = 'rgb(79 104 88 / 0.85)'
let resizeObserver: ResizeObserver | undefined
let stopIntersection: (() => void) | undefined

// Deterministic generator so the static frame is identical between renders (stable screenshots).
function seeded(seed: number) {
  let s = seed >>> 0
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
}

function toRgbTriplet(color: string, fallback: string): string {
  const m = color.match(/rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/)
  return m ? `${m[1]} ${m[2]} ${m[3]}` : fallback
}

function readColors() {
  const el = canvas.value
  if (!el || typeof getComputedStyle !== 'function') return
  const probe = getComputedStyle(el)
  inkRgb = toRgbTriplet(probe.color, inkRgb)
  accentRgb = toRgbTriplet(probe.getPropertyValue('outline-color'), accentRgb)
  lineStyle = `rgb(${inkRgb})`
  dotStyle = `rgb(${inkRgb} / 0.45)`
  accentStyle = `rgb(${accentRgb} / 0.85)`
}

function layout() {
  const el = canvas.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  width = Math.max(1, rect.width)
  height = Math.max(1, rect.height)
  dpr = Math.min(props.maxDpr, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1)
  el.width = Math.round(width * dpr)
  el.height = Math.round(height * dpr)
  ctx = el.getContext('2d')
  const factor = PROFILE_FACTOR[profile.value]
  count = Math.min(props.max, Math.round(((width * height) / 10000) * props.density * factor))
  xs = new Float32Array(count)
  ys = new Float32Array(count)
  vxs = new Float32Array(count)
  vys = new Float32Array(count)
  const rand = seeded(7)
  for (let i = 0; i < count; i++) {
    xs[i] = rand() * width
    ys[i] = rand() * height
    const angle = rand() * Math.PI * 2
    const speed = props.speed * (0.4 + rand() * 0.6)
    vxs[i] = Math.cos(angle) * speed
    vys[i] = Math.sin(angle) * speed
  }
  readColors()
  draw()
}

function step(dt: number) {
  const r = props.pointerRadius
  for (let i = 0; i < count; i++) {
    let x = xs[i]! + vxs[i]! * dt
    let y = ys[i]! + vys[i]! * dt
    if (r > 0) {
      const dx = x - pointerX
      const dy = y - pointerY
      const d2 = dx * dx + dy * dy
      if (d2 < r * r && d2 > 0.01) {
        const d = Math.sqrt(d2)
        const push = ((r - d) / r) * 60 * dt
        x += (dx / d) * push
        y += (dy / d) * push
      }
    }
    if (x < 0) x += width
    else if (x > width) x -= width
    if (y < 0) y += height
    else if (y > height) y -= height
    xs[i] = x
    ys[i] = y
  }
}

function draw() {
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)
  const link = props.linkDistance
  const link2 = link * link
  if (link > 0) {
    ctx.lineWidth = 1
    ctx.strokeStyle = lineStyle
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = xs[i]! - xs[j]!
        const dy = ys[i]! - ys[j]!
        const d2 = dx * dx + dy * dy
        if (d2 > link2) continue
        ctx.globalAlpha = (1 - Math.sqrt(d2) / link) * 0.22
        ctx.beginPath()
        ctx.moveTo(xs[i]!, ys[i]!)
        ctx.lineTo(xs[j]!, ys[j]!)
        ctx.stroke()
      }
    }
  }
  ctx.globalAlpha = 1
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 7 === 0 ? accentStyle : dotStyle
    ctx.beginPath()
    ctx.arc(xs[i]!, ys[i]!, i % 7 === 0 ? 1.9 : 1.3, 0, Math.PI * 2)
    ctx.fill()
  }
}

function tick(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  step(dt)
  draw()
  frame = requestAnimationFrame(tick)
}

function running() {
  return inView.value && pageVisible.value && profile.value !== 'static'
}

function sync() {
  if (typeof requestAnimationFrame !== 'function') return
  if (running() && !frame) {
    last = performance.now()
    frame = requestAnimationFrame(tick)
  } else if (!running() && frame) {
    cancelAnimationFrame(frame)
    frame = 0
    draw()
  }
}

function onPointerMove(event: PointerEvent) {
  const el = canvas.value
  if (!el || event.pointerType === 'touch') return
  const rect = el.getBoundingClientRect()
  pointerX = event.clientX - rect.left
  pointerY = event.clientY - rect.top
}
function onPointerLeave() {
  pointerX = pointerY = -1e6
}

onMounted(() => {
  const el = canvas.value
  if (!el) return
  layout()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => layout())
    resizeObserver.observe(el)
  }
  if (typeof IntersectionObserver === 'undefined') inView.value = true
  stopIntersection = observeIntersection(el, (entry) => (inView.value = entry.isIntersecting))
  if (finePointer() && props.pointerRadius > 0) {
    el.parentElement?.addEventListener('pointermove', onPointerMove, { passive: true })
    el.parentElement?.addEventListener('pointerleave', onPointerLeave, { passive: true })
  }
  sync()
})

watch([inView, pageVisible, profile], sync)
watch(profile, () => layout())
if (glass) watch(glass.dark, () => requestAnimationFrame?.(() => (readColors(), draw())))

onBeforeUnmount(() => {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  resizeObserver?.disconnect()
  stopIntersection?.()
  const parent = canvas.value?.parentElement
  parent?.removeEventListener('pointermove', onPointerMove)
  parent?.removeEventListener('pointerleave', onPointerLeave)
  ctx = null
})

defineExpose({
  /** Number of particles currently simulated (for diagnostics and tests). */
  particleCount: () => count,
  /** Whether the animation loop is running. */
  isRunning: () => frame !== 0,
})
</script>

<template>
  <canvas ref="canvas" class="sg-particle-field" aria-hidden="true" />
</template>

<style scoped>
.sg-particle-field {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  color: var(--ink);
  outline-color: var(--now);
  pointer-events: none;
}

@media print, (forced-colors: active) {
  .sg-particle-field {
    display: none;
  }
}
</style>
