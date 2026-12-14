<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { SgSurface, useSoftGlass } from '@unas-ui/core'
import { AA_LARGE, AA_TEXT, contrastRatio, flatten } from '@unas-ui/core/contrast'

const BRAND = ['--ivory', '--stone', '--graphite', '--sage', '--sand'] as const
const ROLES = [
  ['--ink', 'Primary text'],
  ['--ink-2', 'Secondary text'],
  ['--ink-3', 'Metadata'],
  ['--now', 'Present, focus'],
  ['--now-line', 'Present line'],
  ['--attn', 'Needs a decision'],
  ['--attn-mark', 'Attention marker'],
  ['--fault', 'Error'],
  ['--success', 'Success'],
  ['--info', 'Information'],
  ['--chart-1', 'Chart 1'],
  ['--chart-2', 'Chart 2'],
  ['--chart-3', 'Chart 3'],
  ['--chart-4', 'Chart 4'],
  ['--chart-5', 'Chart 5'],
  ['--chart-6', 'Chart 6'],
  ['--ground', 'Page ground'],
  ['--sg-glass', 'Glass'],
  ['--sg-glass-strong', 'Strong glass'],
  ['--sg-solid', 'Solid surface'],
  ['--sg-well', 'Well'],
  ['--sg-active', 'Active pill'],
] as const
const PAIRS = [
  { token: '--ink', kind: 'text' },
  { token: '--ink-2', kind: 'text' },
  { token: '--ink-3', kind: 'text' },
  { token: '--now', kind: 'text' },
  { token: '--attn', kind: 'text' },
  { token: '--fault', kind: 'text' },
  { token: '--success', kind: 'text' },
  { token: '--info', kind: 'text' },
  { token: '--now-line', kind: 'graphic' },
  { token: '--attn-mark', kind: 'graphic' },
  { token: '--chart-1', kind: 'graphic' },
  { token: '--chart-2', kind: 'graphic' },
  { token: '--chart-3', kind: 'graphic' },
  { token: '--chart-4', kind: 'graphic' },
  { token: '--chart-5', kind: 'graphic' },
  { token: '--chart-6', kind: 'graphic' },
] as const
const BACKGROUNDS = [
  { id: 'ground', label: 'Ground', layers: ['--ground'] },
  { id: 'glass', label: 'Glass', layers: ['--ground', '--sg-glass'] },
  { id: 'solid', label: 'Solid', layers: ['--ground', '--sg-solid'] },
  { id: 'active', label: 'Active pill', layers: ['--ground', '--sg-glass', '--sg-active'] },
] as const

const { dark, reduceTransparency } = useSoftGlass()
const values = ref<Record<string, string>>({})
const rows = ref<
  { token: string; kind: string; ratios: { bg: string; ratio: number; ok: boolean }[] }[]
>([])

function read() {
  const style = getComputedStyle(document.documentElement)
  const get = (name: string) => style.getPropertyValue(name).trim()
  const all = [...BRAND, ...ROLES.map(([token]) => token)]
  values.value = Object.fromEntries(all.map((token) => [token, get(token)]))
  rows.value = PAIRS.map(({ token, kind }) => ({
    token,
    kind,
    ratios: BACKGROUNDS.map((bg) => {
      const ratio = contrastRatio(get(token), flatten(bg.layers.map((layer) => get(layer))))
      return { bg: bg.id, ratio, ok: ratio >= (kind === 'text' ? AA_TEXT : AA_LARGE) }
    }),
  }))
}

onMounted(read)
watch([dark, reduceTransparency], () => nextTick(read))
const fmt = (n: number) => n.toFixed(1)
</script>

<template>
  <div class="foundation-demo">
    <header class="foundation-head">
      <p class="sg-eyebrow">Foundations · live values</p>
      <h1 class="sg-title">Colors</h1>
      <p class="sg-lead">
        Graphite ink, sage for the present, sand for attention and red reserved for errors. Values
        are read from the active theme{{ dark ? ' (dark)' : ' (light)'
        }}{{ reduceTransparency ? ', reduced transparency' : '' }}.
      </p>
    </header>

    <SgSurface material="solid" as="section" class="foundation-card">
      <h2 class="sg-heading">Brand constants</h2>
      <ul class="swatches">
        <li v-for="token in BRAND" :key="token">
          <span class="swatch" :style="{ background: `var(${token})` }" />
          <code class="sg-mono">{{ token }}</code>
          <span class="sg-meta sg-mono">{{ values[token] }}</span>
        </li>
      </ul>
    </SgSurface>

    <SgSurface material="solid" as="section" class="foundation-card">
      <h2 class="sg-heading">Semantic roles</h2>
      <ul class="swatches">
        <li v-for="[token, label] in ROLES" :key="token">
          <span class="swatch checker"><span :style="{ background: `var(${token})` }" /></span>
          <span>{{ label }}</span>
          <code class="sg-meta sg-mono">{{ token }} · {{ values[token] }}</code>
        </li>
      </ul>
    </SgSurface>

    <SgSurface material="solid" as="section" class="foundation-card">
      <h2 class="sg-heading">Calculated contrast on solid backgrounds</h2>
      <p class="sg-meta note">
        WCAG 2.2 AA thresholds: 4.5:1 for body text and 3:1 for graphical elements. Translucent
        layers are composited over the page ground without the ambient light.
      </p>
      <div class="table-wrap">
        <table class="contrast-table">
          <thead>
            <tr>
              <th scope="col">Color</th>
              <th scope="col">Usage</th>
              <th v-for="bg in BACKGROUNDS" :key="bg.id" scope="col">{{ bg.label }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.token">
              <th scope="row">
                <span class="dot" :style="{ background: `var(${row.token})` }" />
                <code class="sg-mono">{{ row.token }}</code>
              </th>
              <td>{{ row.kind }}</td>
              <td v-for="r in row.ratios" :key="r.bg" :class="{ fail: !r.ok }">
                {{ fmt(r.ratio) }}:1
                <span v-if="!r.ok" class="flag">below</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </SgSurface>
  </div>
</template>

<style scoped>
.foundation-demo {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 1080px;
}

.foundation-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.foundation-card {
  padding: 20px 22px;
}

.swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 14px 20px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.swatches li {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr);
  grid-template-rows: auto auto;
  column-gap: 12px;
  align-items: center;
}

.swatches li > :not(.swatch) {
  grid-column: 2;
  min-width: 0;
  overflow-wrap: anywhere;
}

.swatch {
  grid-row: span 2;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  box-shadow: inset 0 0 0 0.5px var(--rule);
}

.checker {
  overflow: hidden;
  background: repeating-conic-gradient(#0000 0 25%, #29342e14 0 50%) 0 0 / 10px 10px;
}

.checker span {
  display: block;
  width: 100%;
  height: 100%;
}

.note {
  margin: 6px 0 14px;
  max-width: 68ch;
}

.table-wrap {
  overflow-x: auto;
}

.contrast-table {
  width: 100%;
  min-width: 680px;
  border-collapse: collapse;
}

.contrast-table th,
.contrast-table td {
  padding: 8px 12px 8px 0;
  border-bottom: 1px solid var(--rule-soft);
  text-align: left;
  font-size: var(--t-s);
}

.contrast-table thead th {
  color: var(--ink-3);
  font-weight: 550;
}

.contrast-table th[scope='row'] {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.dot {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  box-shadow: inset 0 0 0 0.5px var(--rule);
}

.fail {
  color: var(--fault);
  font-weight: 600;
}

.flag {
  font-size: 11px;
}
</style>
