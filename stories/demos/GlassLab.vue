<script setup lang="ts">
// Unas Glass Lab — move the light, change the backdrop, tune a material and copy the resulting tokens.
// Built only from public pieces: SgSurface, SgCard, SgCodeBlock, the material tokens and GLASS_MATERIALS.
import { computed, reactive, ref } from 'vue'
import {
  GLASS_MATERIALS,
  SgCard,
  SgCodeBlock,
  SgSurface,
  useSoftGlass,
  type GlassMaterial,
} from '@unas-ui/core'
import GlassStage from './GlassStage.vue'

type Backdrop = 'ambient' | 'forms' | 'grid' | 'photo'

const material = ref<GlassMaterial>('soft')
const backdrop = ref<Backdrop>('ambient')
const reactiveLight = ref(true)
const liquid = ref(false)
const depth = ref<0 | 1 | 2 | 3 | 4 | 5>(3)

// Material token overrides, scoped to the stage (custom properties cascade into every surface inside).
const DEFAULTS: Record<GlassMaterial, { blur: number; tint: number; sheen: number; rim: number }> =
  {
    soft: { blur: 24, tint: 65, sheen: 50, rim: 95 },
    frosted: { blur: 36, tint: 82, sheen: 38, rim: 90 },
    crystal: { blur: 12, tint: 22, sheen: 72, rim: 100 },
    smoked: { blur: 28, tint: 78, sheen: 16, rim: 34 },
    solid: { blur: 0, tint: 100, sheen: 22, rim: 80 },
  }
const tune = reactive({ ...DEFAULTS.soft })
function selectMaterial(next: GlassMaterial) {
  material.value = next
  Object.assign(tune, DEFAULTS[next])
}

// Light source position in % of the stage; the light direction points from the source to the centre.
const sun = reactive({ x: 18, y: 12 })
const angle = computed(() => {
  const dx = 50 - sun.x
  const dy = 50 - sun.y
  return Math.round(((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360)
})

const stage = ref<HTMLElement | null>(null)
let dragging = false
function moveSun(event: PointerEvent) {
  if (!dragging || !stage.value) return
  const rect = stage.value.getBoundingClientRect()
  sun.x = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100))
  sun.y = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100))
}
function startDrag(event: PointerEvent) {
  dragging = true
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}
function sunKey(event: KeyboardEvent) {
  const step = event.shiftKey ? 10 : 3
  const moves: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  }
  const move = moves[event.key]
  if (!move) return
  event.preventDefault()
  sun.x = Math.min(100, Math.max(0, sun.x + move[0]))
  sun.y = Math.min(100, Math.max(0, sun.y + move[1]))
}

const TINTS: Record<GlassMaterial, string> = {
  soft: '249 248 244',
  frosted: '246 245 240',
  crystal: '255 255 255',
  smoked: '23 29 26',
  solid: '252 251 249',
}

const DARK_TINTS: Record<GlassMaterial, string> = {
  soft: '29 35 32',
  frosted: '28 35 32',
  crystal: '255 255 255',
  smoked: '7 10 9',
  solid: '25 31 28',
}
const glass = useSoftGlass()

const overrides = computed(() => {
  const m = material.value
  const tint = glass.dark.value ? DARK_TINTS[m] : TINTS[m]
  return {
    '--glass-light-angle': `${angle.value}deg`,
    [`--glass-${m}-blur`]: `${tune.blur}px`,
    [`--glass-${m}-tint`]: `rgb(${tint} / ${tune.tint / 100})`,
    [`--glass-${m}-sheen`]: String(tune.sheen / 100),
    [`--glass-${m}-rim`]: String(tune.rim / 100),
  } as Record<string, string>
})

const css = computed(
  () =>
    `/* Unas Glass Lab — ${material.value} material, light from ${angle.value}° (${glass.dark.value ? 'dark' : 'light'} theme) */\n${glass.dark.value ? ':root.unas-dark' : ':root'} {\n` +
    Object.entries(overrides.value)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join('\n') +
    '\n}',
)

function reset() {
  Object.assign(tune, DEFAULTS[material.value])
  sun.x = 18
  sun.y = 12
}
</script>

<template>
  <div class="lab">
    <header class="intro">
      <p class="sg-eyebrow">Labs · Glass</p>
      <h1 class="sg-title">Glass Lab</h1>
      <p class="sg-lead">
        Drag the light, change what lies behind the glass and tune the material. Rim and sheen are a
        lighting approximation (simulated refraction), not an optical simulation.
      </p>
    </header>

    <div class="layout">
      <section class="controls sg-mat sg-mat--frosted sg-depth-3" aria-label="Material controls">
        <fieldset>
          <legend>Material</legend>
          <div class="chips">
            <label
              v-for="m in GLASS_MATERIALS"
              :key="m.name"
              class="chip"
              :class="{ on: material === m.name }"
            >
              <input
                type="radio"
                name="material"
                :value="m.name"
                :checked="material === m.name"
                @change="selectMaterial(m.name)"
              />
              {{ m.label }}
            </label>
          </div>
          <p class="help">{{ GLASS_MATERIALS.find((m) => m.name === material)?.use }}</p>
        </fieldset>

        <fieldset>
          <legend>Backdrop</legend>
          <div class="chips">
            <label
              v-for="b in ['ambient', 'forms', 'grid', 'photo'] as Backdrop[]"
              :key="b"
              class="chip"
              :class="{ on: backdrop === b }"
            >
              <input v-model="backdrop" type="radio" name="backdrop" :value="b" />
              {{ b }}
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Tokens</legend>
          <label class="range">
            <span
              >Blur <output>{{ tune.blur }} px</output></span
            >
            <input v-model.number="tune.blur" type="range" min="0" max="60" />
          </label>
          <label class="range">
            <span
              >Tint opacity <output>{{ tune.tint }} %</output></span
            >
            <input v-model.number="tune.tint" type="range" min="0" max="100" />
          </label>
          <label class="range">
            <span
              >Sheen <output>{{ tune.sheen }} %</output></span
            >
            <input v-model.number="tune.sheen" type="range" min="0" max="100" />
          </label>
          <label class="range">
            <span
              >Rim light <output>{{ tune.rim }} %</output></span
            >
            <input v-model.number="tune.rim" type="range" min="0" max="100" />
          </label>
          <label class="range">
            <span
              >Depth <output>{{ depth }}</output></span
            >
            <input v-model.number="depth" type="range" min="0" max="5" />
          </label>
        </fieldset>

        <fieldset class="toggles">
          <legend>Behaviour</legend>
          <label><input v-model="reactiveLight" type="checkbox" /> Reactive light</label>
          <label><input v-model="liquid" type="checkbox" /> Liquid drift</label>
        </fieldset>

        <button type="button" class="reset" @click="reset">Reset</button>
      </section>

      <div class="stage-col">
        <div
          ref="stage"
          class="stage-wrap"
          :style="overrides"
          @pointermove="moveSun"
          @pointerup="dragging = false"
        >
          <GlassStage :backdrop="backdrop" min-height="440px">
            <SgSurface
              :material="material"
              :depth="depth"
              :reactive="reactiveLight"
              :liquid="liquid"
              radius="xl"
              class="hero-pane"
            >
              <p class="sg-eyebrow">{{ material }} · depth {{ depth }}</p>
              <h2 class="sg-heading">Light from {{ angle }}°</h2>
              <p class="sg-meta">
                The rim brightens on the side facing the light; the sheen falls away from it.
              </p>
            </SgSurface>
          </GlassStage>
          <button
            type="button"
            class="sun"
            :style="{ left: `${sun.x}%`, top: `${sun.y}%` }"
            :aria-label="`Light source, ${angle} degrees. Drag or use arrow keys to move.`"
            @pointerdown="startDrag"
            @keydown="sunKey"
          />
        </div>

        <div class="compare">
          <SgCard
            v-for="m in GLASS_MATERIALS"
            :key="m.name"
            :material="m.name"
            :title="m.label"
            :description="`Cost: ${m.cost}`"
            padding="sm"
            reactive
          />
        </div>

        <SgCodeBlock :code="css" language="css" filename="glass-overrides.css" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.lab {
  display: grid;
  gap: 24px;
}

.intro {
  display: grid;
  gap: 6px;
  max-width: 70ch;
}

.intro .sg-title,
.intro .sg-lead {
  margin: 0;
}

.layout {
  display: grid;
  grid-template-columns: minmax(240px, 290px) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.controls {
  position: sticky;
  top: 16px;
  display: grid;
  gap: 18px;
  padding: 18px;
  border-radius: var(--r-xl);
}

fieldset {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  border: 0;
}

legend {
  margin-bottom: 8px;
  padding: 0;
  color: var(--ink-3);
  font-size: var(--t-2xs);
  font-weight: var(--w-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  position: relative;
  padding: 4px 10px;
  border-radius: var(--r-pill);
  background: var(--chip);
  color: var(--ink-2);
  font-size: var(--t-xs);
  text-transform: capitalize;
  cursor: pointer;
}

.chip.on {
  background: var(--sg-active);
  box-shadow: var(--sg-press);
  color: var(--ink);
  font-weight: var(--w-semibold);
}

.chip input {
  position: absolute;
  opacity: 0;
  inset: 0;
  cursor: pointer;
}

.chip:has(input:focus-visible) {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: 2px;
}

.help {
  margin: 0;
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.range {
  display: grid;
  gap: 4px;
  color: var(--ink-2);
  font-size: var(--t-xs);
}

.range span {
  display: flex;
  justify-content: space-between;
}

.range output {
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.range input {
  width: 100%;
  accent-color: var(--now);
}

.toggles label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ink-2);
  font-size: var(--t-s);
}

.toggles input {
  accent-color: var(--now);
}

.reset {
  justify-self: start;
  padding: 6px 12px;
  border: 0;
  border-radius: var(--r-control);
  background: var(--secondary);
  box-shadow: inset 0 0 0 1px var(--secondary-border);
  color: var(--ink);
  font: inherit;
  font-size: var(--t-s);
  cursor: pointer;
}

.reset:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

.stage-col {
  display: grid;
  gap: 20px;
  min-width: 0;
}

.stage-wrap {
  position: relative;
  touch-action: none;
}

.hero-pane {
  display: grid;
  gap: 6px;
  width: min(380px, 100%);
  padding: 26px 28px;
}

.hero-pane .sg-heading,
.hero-pane .sg-meta {
  margin: 0;
}

.sun {
  position: absolute;
  width: 30px;
  height: 30px;
  margin: -15px 0 0 -15px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: radial-gradient(circle, #fff7e6 0%, #f0cfae 60%, #e2bf98 100%);
  box-shadow:
    0 0 0 6px rgb(255 240 210 / 0.35),
    0 0 40px 12px rgb(255 232 196 / 0.6);
  cursor: grab;
}

.sun:active {
  cursor: grabbing;
}

.sun:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: 4px;
}

.compare {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  padding: 20px;
  border-radius: var(--r-xl);
  background:
    radial-gradient(60% 80% at 20% 30%, #9fb7a8 0, transparent 70%),
    radial-gradient(60% 80% at 80% 70%, #e2bf98 0, transparent 70%), var(--ground);
}

@media (max-width: 860px) {
  .layout {
    grid-template-columns: 1fr;
  }
  .controls {
    position: static;
  }
}
</style>
