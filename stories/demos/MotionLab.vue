<script setup lang="ts">
// Unas Motion Lab — springs, easings, presets and profiles, all driven by the public motion API.
import { computed, reactive, ref } from 'vue'
import {
  MOTION_SCALE,
  SPRINGS,
  SgCodeBlock,
  SgPresence,
  SgStagger,
  animate,
  interrupt,
  springEasing,
  springPosition,
  useSoftGlass,
  type MotionPreset,
  type MotionProfile,
  type SpringName,
} from '@unas-ui/core'

const glass = useSoftGlass()
const PROFILES: MotionProfile[] = ['static', 'subtle', 'expressive', 'immersive']

/* ---------------------------------------------------------------- spring */
const spring = reactive({ stiffness: 170, damping: 24, mass: 1 })
const preset = ref<SpringName | 'custom'>('gentle')
function usePreset(name: SpringName) {
  preset.value = name
  Object.assign(spring, { mass: 1, ...SPRINGS[name] })
}
const result = computed(() => springEasing({ ...spring }))

const W = 420
const H = 200
const curve = computed(() => {
  const settle = result.value.duration / 1000 || 0.001
  const top = Math.max(1.25, 1 + result.value.overshoot + 0.05)
  const pts: string[] = []
  for (let i = 0; i <= 120; i++) {
    const t = (settle * i) / 120
    const y = springPosition({ ...spring }, t)
    pts.push(`${((i / 120) * W).toFixed(1)},${(H - (y / top) * H).toFixed(1)}`)
  }
  return { d: `M${pts.join('L')}`, target: H - (1 / top) * H }
})

const slow = ref(false)
const puck = ref<HTMLElement | null>(null)
let running: Animation | null = null
const out = ref(false)

function play() {
  const el = puck.value
  const track = el?.parentElement
  if (!el || !track) return
  interrupt(running)
  out.value = !out.value
  const travel = Math.max(0, track.clientWidth - el.offsetWidth - 20)
  const [from, to] = out.value ? [0, travel] : [travel, 0]
  // Respects the motion profile: under static / reduced motion it jumps to the end.
  running = animate(el, [{ translate: `${from}px 0` }, { translate: `${to}px 0` }], {
    spring: { ...spring },
  })
  if (running && slow.value) running.playbackRate = 0.25
}

const css = computed(
  () =>
    `/* stiffness ${spring.stiffness} · damping ${spring.damping} · mass ${spring.mass} */\n` +
    `.element {\n  transition: transform ${result.value.duration}ms ${result.value.easing};\n}\n\n` +
    `// JavaScript (Web Animations API)\nimport { animate } from '@unas-ui/core'\n` +
    `animate(el, [{ transform: 'scale(.9)' }, { transform: 'none' }], {\n  spring: { stiffness: ${spring.stiffness}, damping: ${spring.damping}, mass: ${spring.mass} },\n})`,
)

/* ---------------------------------------------------------------- presets */
const PRESETS: MotionPreset[] = ['fade', 'rise', 'sink', 'scale', 'blur', 'glass', 'slide']
const shown = reactive<Record<MotionPreset, boolean>>(
  Object.fromEntries(PRESETS.map((p) => [p, true])) as Record<MotionPreset, boolean>,
)
function replayPresets() {
  PRESETS.forEach((p) => (shown[p] = false))
  setTimeout(() => PRESETS.forEach((p) => (shown[p] = true)), 260)
}

/* ---------------------------------------------------------------- list */
let n = 4
const list = ref([1, 2, 3, 4])
function addItem() {
  list.value.splice(Math.floor(Math.random() * (list.value.length + 1)), 0, ++n)
}
function shuffle() {
  list.value = [...list.value].sort(() => Math.random() - 0.5)
}
function removeItem(id: number) {
  list.value = list.value.filter((i) => i !== id)
}
</script>

<template>
  <div class="lab">
    <header class="intro">
      <p class="sg-eyebrow">Labs · Motion</p>
      <h1 class="sg-title">Motion Lab</h1>
      <p class="sg-lead">
        Every animation in Unas UI goes through one profile and one set of springs. Change the
        profile here: it is the real runtime setting, so every component on the page follows.
      </p>
      <div class="profiles" role="radiogroup" aria-label="Motion profile">
        <button
          v-for="p in PROFILES"
          :key="p"
          type="button"
          role="radio"
          class="pill"
          :aria-checked="glass.choices.motionProfile === p"
          @click="glass.choices.motionProfile = p"
        >
          {{ p }} <span class="scale">×{{ MOTION_SCALE[p] }}</span>
        </button>
      </div>
      <p v-if="glass.reduceMotion.value" class="notice">
        Reduced motion is active, so the effective profile is <strong>static</strong> whatever you
        choose.
      </p>
    </header>

    <section class="panel sg-mat sg-mat--soft sg-depth-2" aria-labelledby="spring-title">
      <h2 id="spring-title" class="sg-heading">Spring designer</h2>
      <div class="spring">
        <div class="params">
          <div class="chips">
            <button
              v-for="(_, name) in SPRINGS"
              :key="name"
              type="button"
              class="pill"
              :aria-pressed="preset === name"
              @click="usePreset(name)"
            >
              {{ name }}
            </button>
          </div>
          <label class="range">
            <span
              >Stiffness <output>{{ spring.stiffness }}</output></span
            >
            <input
              v-model.number="spring.stiffness"
              type="range"
              min="40"
              max="800"
              @input="preset = 'custom'"
            />
          </label>
          <label class="range">
            <span
              >Damping <output>{{ spring.damping }}</output></span
            >
            <input
              v-model.number="spring.damping"
              type="range"
              min="4"
              max="60"
              @input="preset = 'custom'"
            />
          </label>
          <label class="range">
            <span
              >Mass <output>{{ spring.mass }}</output></span
            >
            <input
              v-model.number="spring.mass"
              type="range"
              min="0.5"
              max="4"
              step="0.1"
              @input="preset = 'custom'"
            />
          </label>
          <dl class="stats">
            <div>
              <dt>Settle</dt>
              <dd>{{ result.duration }} ms</dd>
            </div>
            <div>
              <dt>Overshoot</dt>
              <dd>{{ Math.round(result.overshoot * 100) }} %</dd>
            </div>
            <div>
              <dt>Damping ratio</dt>
              <dd>
                {{ result.dampingRatio.toFixed(2) }}
                <span class="muted">{{
                  result.dampingRatio < 1
                    ? 'bouncy'
                    : result.dampingRatio === 1
                      ? 'critical'
                      : 'over-damped'
                }}</span>
              </dd>
            </div>
          </dl>
        </div>
        <figure class="graph">
          <svg
            :viewBox="`0 0 ${W} ${H}`"
            role="img"
            :aria-label="`Spring curve: settles in ${result.duration} milliseconds with ${Math.round(result.overshoot * 100)} percent overshoot`"
          >
            <line x1="0" :x2="W" :y1="curve.target" :y2="curve.target" class="target" />
            <path :d="curve.d" class="curve" />
          </svg>
          <figcaption>Position over time — the dashed line is the target.</figcaption>
        </figure>
      </div>
      <div class="track">
        <div ref="puck" class="puck sg-mat sg-mat--crystal sg-depth-3" />
      </div>
      <div class="actions">
        <button type="button" class="btn primary" @click="play">Play</button>
        <label class="check"><input v-model="slow" type="checkbox" /> Slow motion (¼ speed)</label>
      </div>
      <SgCodeBlock :code="css" language="css" filename="spring.css" wrap />
    </section>

    <section class="panel sg-mat sg-mat--soft sg-depth-2" aria-labelledby="presets-title">
      <div class="row">
        <h2 id="presets-title" class="sg-heading">Presence presets</h2>
        <button type="button" class="btn" @click="replayPresets">Replay</button>
      </div>
      <div class="presets">
        <div v-for="p in PRESETS" :key="p" class="preset-cell">
          <SgPresence :preset="p">
            <div v-if="shown[p]" class="preset-tile sg-mat sg-mat--frosted sg-depth-2">{{ p }}</div>
          </SgPresence>
        </div>
      </div>
    </section>

    <section class="panel sg-mat sg-mat--soft sg-depth-2" aria-labelledby="list-title">
      <div class="row">
        <h2 id="list-title" class="sg-heading">Animated list (FLIP)</h2>
        <div class="row">
          <button type="button" class="btn" @click="addItem">Add</button>
          <button type="button" class="btn" @click="shuffle">Shuffle</button>
        </div>
      </div>
      <SgStagger as="ul" preset="glass" class="list">
        <li v-for="id in list" :key="id" class="list-item sg-mat sg-mat--solid sg-depth-1">
          Item {{ id }}
          <button
            type="button"
            class="link"
            :aria-label="`Remove item ${id}`"
            @click="removeItem(id)"
          >
            Remove
          </button>
        </li>
      </SgStagger>
    </section>
  </div>
</template>

<style scoped>
.lab {
  display: grid;
  gap: 24px;
  max-width: 1080px;
}

.intro {
  display: grid;
  gap: 8px;
}

.intro .sg-title,
.intro .sg-lead {
  margin: 0;
}

.profiles,
.chips,
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.row {
  justify-content: space-between;
}

.pill {
  padding: 5px 12px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--chip);
  color: var(--ink-2);
  font: inherit;
  font-size: var(--t-s);
  text-transform: capitalize;
  cursor: pointer;
}

.pill[aria-checked='true'],
.pill[aria-pressed='true'] {
  background: var(--sg-active);
  box-shadow: var(--sg-press);
  color: var(--ink);
  font-weight: var(--w-semibold);
}

.pill:focus-visible,
.btn:focus-visible,
.link:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

.scale {
  color: var(--ink-3);
  font-size: var(--t-2xs);
}

.notice {
  margin: 0;
  color: var(--attn);
  font-size: var(--t-s);
}

.panel {
  display: grid;
  gap: 16px;
  padding: 22px;
  border-radius: var(--r-xl);
}

.panel .sg-heading {
  margin: 0;
}

.spring {
  display: grid;
  grid-template-columns: minmax(220px, 300px) minmax(0, 1fr);
  gap: 24px;
}

.params {
  display: grid;
  gap: 12px;
  align-content: start;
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

.range input,
.check input {
  accent-color: var(--now);
}

.stats {
  display: grid;
  gap: 4px;
  margin: 0;
}

.stats div {
  display: flex;
  justify-content: space-between;
  font-size: var(--t-s);
}

.stats dt {
  color: var(--ink-3);
}

.stats dd {
  margin: 0;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  font-weight: var(--w-semibold);
}

.muted {
  color: var(--ink-3);
  font-weight: var(--w-regular);
}

.graph {
  margin: 0;
  padding: 12px;
  border-radius: var(--r-l);
  background: var(--sg-well);
}

.graph svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.target {
  stroke: var(--ink-3);
  stroke-dasharray: 4 4;
}

.curve {
  fill: none;
  stroke: var(--now);
  stroke-width: 2.5;
  stroke-linecap: round;
}

.graph figcaption {
  margin-top: 6px;
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.track {
  position: relative;
  height: 72px;
  padding: 10px;
  border-radius: var(--r-l);
  background:
    repeating-linear-gradient(90deg, var(--rule-soft) 0 1px, transparent 1px 40px), var(--sg-well);
}

.puck {
  width: 52px;
  height: 52px;
  border-radius: 16px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.check {
  display: flex;
  gap: 8px;
  color: var(--ink-2);
  font-size: var(--t-s);
}

.btn {
  padding: 7px 14px;
  border: 0;
  border-radius: var(--r-control);
  background: var(--secondary);
  box-shadow: inset 0 0 0 1px var(--secondary-border);
  color: var(--ink);
  font: inherit;
  font-size: var(--t-s);
  cursor: pointer;
}

.btn.primary {
  background: var(--primary);
  box-shadow: none;
  color: var(--primary-fg);
}

.presets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 12px;
}

.preset-cell {
  display: grid;
  height: 96px;
  place-items: center;
  border-radius: var(--r-l);
  background: var(--sg-well);
}

.preset-tile {
  display: grid;
  width: 80px;
  height: 64px;
  place-items: center;
  border-radius: var(--r-m);
  color: var(--ink);
  font-size: var(--t-s);
  font-weight: var(--w-semibold);
}

.list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.list-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 14px;
  border-radius: var(--r-m);
  color: var(--ink);
  font-size: var(--t-s);
}

.link {
  border: 0;
  background: none;
  color: var(--ink-3);
  font: inherit;
  font-size: var(--t-xs);
  text-decoration: underline;
  cursor: pointer;
}

@media (max-width: 760px) {
  .spring {
    grid-template-columns: 1fr;
  }
}
</style>
