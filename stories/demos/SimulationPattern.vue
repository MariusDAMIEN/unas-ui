<script setup lang="ts">
import { computed, ref } from 'vue'
import { Sun, Building2, Network } from 'lucide-vue-next'
import { SgBarChart, SgDiagram, SgPageHeader, SgSurface, type FlowStep } from '@unas-ui/core'

// Illustrative scenario, not an engineering model: every reading derives from the two controls.
const sunlight = ref(70)
const demand = ref(55)
const selected = ref('production')
const defaultPositions = {
  production: { x: 18, y: 62 },
  distribution: { x: 50, y: 42 },
  balance: { x: 82, y: 62 },
}
const positions = ref<Record<string, { x: number; y: number }>>(structuredClone(defaultPositions))
function moveNode(position: { id: string; x: number; y: number }) {
  positions.value[position.id] = { x: position.x, y: position.y }
}
function resetLayout() {
  positions.value = structuredClone(defaultPositions)
}
const generation = computed(() => sunlight.value * 0.12)
const consumption = computed(() => demand.value * 0.1)
const balance = computed(() => generation.value - consumption.value)
const fmt = (value: number) => value.toFixed(1)
const steps = computed<FlowStep[]>(() => [
  {
    id: 'production',
    label: 'Solar array',
    description: 'Generation',
    value: `${fmt(generation.value)} kW`,
    status: 'Online',
    tone: 'success',
  },
  {
    id: 'distribution',
    label: 'Building',
    description: 'Current demand',
    value: `${fmt(consumption.value)} kW`,
    status: 'Active',
    tone: 'success',
  },
  {
    id: 'balance',
    label: 'Grid exchange',
    description: balance.value >= 0 ? 'Surplus sent to grid' : 'Drawn from grid',
    value: `${fmt(Math.abs(balance.value))} kW`,
    status: balance.value >= 0 ? 'Exporting' : 'Importing',
    tone: balance.value >= 0 ? 'success' : 'warning',
  },
])
const diagramNodes = computed(() =>
  steps.value.map((step) => ({
    ...step,
    ...(positions.value[step.id] ?? { x: 50, y: 50 }),
  })),
)
const diagramEdges = computed(() => [
  { id: 'supply', from: 'production', to: 'distribution', active: generation.value > 0 },
  {
    id: 'grid',
    from: 'distribution',
    to: 'balance',
    active: Math.abs(balance.value) > 0.01,
    reverse: balance.value < 0,
  },
])
const details = computed(
  () =>
    ({
      production: {
        title: 'Solar array',
        text: 'Change sunlight to see how production responds across the system.',
      },
      distribution: {
        title: 'Building demand',
        text: 'Change demand to explore how the building uses available generation.',
      },
      balance: {
        title: 'Grid exchange',
        text: 'The difference between production and demand is exchanged with the grid.',
      },
    })[selected.value] ?? { title: '', text: '' },
)
const points = computed(() => [
  { label: 'Production', value: generation.value, displayValue: fmt(generation.value) },
  { label: 'Demand', value: consumption.value, displayValue: fmt(consumption.value) },
  {
    label: balance.value >= 0 ? 'Export' : 'Import',
    value: Math.abs(balance.value),
    displayValue: fmt(Math.abs(balance.value)),
  },
])
</script>

<template>
  <div class="simulation">
    <SgPageHeader
      eyebrow="Interactive pattern · simulation"
      title="Energy lab"
      description="Explore how generation and demand shape the flow of energy through a building."
    />
    <div class="layout">
      <div class="workspace">
        <SgSurface material="solid" as="section" class="panel flow-panel">
          <div class="section-heading">
            <div>
              <p class="eyebrow">LIVE SCENARIO</p>
              <h2>Energy flow</h2>
              <p class="support">Select or drag a stage to explore the system.</p>
            </div>
            <span class="live"><span /> Interactive</span>
          </div>
          <SgDiagram
            v-model="selected"
            label="Energy flow stages"
            :nodes="diagramNodes"
            :edges="diagramEdges"
            animated
            editable
            zoom-controls
            @move="moveNode"
          >
            <template #icon="{ node }">
              <Sun v-if="node.id === 'production'" :size="21" :stroke-width="1.5" />
              <Building2 v-else-if="node.id === 'distribution'" :size="21" :stroke-width="1.5" />
              <Network v-else :size="21" :stroke-width="1.5" />
            </template>
          </SgDiagram>
          <div class="canvas-actions">
            <span>Drag to rearrange · use arrow keys for precision</span
            ><button type="button" @click="resetLayout">Reset layout</button>
          </div>
          <div class="detail">
            <div>
              <span class="detail-label">SELECTED STAGE</span>
              <h3>{{ details.title }}</h3>
              <p>{{ details.text }}</p>
            </div>
            <span class="detail-arrow" aria-hidden="true">↗</span>
          </div>
        </SgSurface>
        <SgSurface material="solid" as="section" class="panel chart-panel">
          <div class="section-heading">
            <div>
              <p class="eyebrow">SYSTEM BALANCE</p>
              <h2>Power at a glance</h2>
              <p class="support">Instantaneous values for this scenario.</p>
            </div>
            <span class="unit">kW</span>
          </div>
          <SgBarChart :points="points" label="Power by stage" unit="kW"
            >Production, demand and grid exchange · illustrative values</SgBarChart
          >
        </SgSurface>
      </div>
      <SgSurface material="solid" as="aside" class="panel controls">
        <div>
          <p class="eyebrow">SCENARIO</p>
          <h2>Adjust inputs</h2>
          <p class="support">Move the controls to explore the system response.</p>
        </div>
        <div class="control">
          <div class="control-heading">
            <label for="sunlight">Sunlight</label><output for="sunlight">{{ sunlight }}%</output>
          </div>
          <input id="sunlight" v-model.number="sunlight" type="range" min="0" max="100" />
          <div class="scale"><span>Low</span><span>High</span></div>
        </div>
        <div class="control">
          <div class="control-heading">
            <label for="demand">Building demand</label><output for="demand">{{ demand }}%</output>
          </div>
          <input id="demand" v-model.number="demand" type="range" min="0" max="100" />
          <div class="scale"><span>Low</span><span>High</span></div>
        </div>
        <div class="summary">
          <span>GRID EXCHANGE</span
          ><strong
            >{{ balance >= 0 ? '+' : '−' }}{{ fmt(Math.abs(balance)) }} <small>kW</small></strong
          >
          <p>{{ balance >= 0 ? 'Surplus available for export' : 'Additional energy needed' }}</p>
        </div>
        <p class="note">
          Illustrative model for exploring interface patterns. Values are not predictions.
        </p>
      </SgSurface>
    </div>
  </div>
</template>

<style scoped>
.simulation {
  display: grid;
  gap: var(--s5);
  max-width: 1280px;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: var(--s4);
  align-items: start;
}
.workspace {
  display: grid;
  min-width: 0;
  gap: var(--s4);
}
.panel {
  min-width: 0;
  padding: var(--s5);
}
.flow-panel,
.chart-panel,
.controls {
  display: flex;
  flex-direction: column;
  gap: var(--s5);
}
.section-heading {
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: var(--s3);
}
h2,
h3,
p {
  margin: 0;
}
h2 {
  color: var(--ink);
  font-size: var(--t-l);
  font-weight: var(--w-semibold);
  letter-spacing: -0.02em;
}
h3 {
  color: var(--ink);
  font-size: var(--t-m);
  font-weight: var(--w-semibold);
}
.eyebrow,
.detail-label {
  color: var(--ink-3);
  font-size: var(--t-xs);
  font-weight: var(--w-semibold);
  letter-spacing: 0.08em;
  margin-bottom: var(--s2);
}
.support,
.detail p,
.summary p,
.note {
  color: var(--ink-3);
  font-size: var(--t-s);
  line-height: 1.5;
}
.support {
  margin-top: var(--s2);
}
.live {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  white-space: nowrap;
  color: var(--success);
  font-size: var(--t-xs);
  font-weight: var(--w-medium);
}
.live span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}
.detail {
  display: flex;
  justify-content: space-between;
  gap: var(--s3);
  padding: var(--s4);
  border-radius: var(--r-m);
  background: var(--bg-field);
}
.canvas-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--s2);
  margin-top: calc(-1 * var(--s4));
  color: var(--ink-3);
  font-size: var(--t-xs);
}
.canvas-actions button {
  padding: 0;
  border: 0;
  background: none;
  color: var(--ink-2);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}
.canvas-actions button:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}
.detail p {
  margin-top: var(--s1);
}
.detail-arrow {
  color: var(--ink-3);
  font-size: var(--t-l);
}
.unit {
  color: var(--ink-3);
  font-size: var(--t-s);
}
.control {
  display: grid;
  gap: var(--s2);
}
.control-heading,
.scale {
  display: flex;
  justify-content: space-between;
  gap: var(--s2);
}
.control-heading {
  color: var(--ink);
  font-size: var(--t-s);
  font-weight: var(--w-medium);
}
.control-heading output {
  font-variant-numeric: tabular-nums;
}
input[type='range'] {
  width: 100%;
  margin: 0;
  accent-color: var(--accent);
  cursor: pointer;
}
input[type='range']:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 4px;
}
.scale {
  color: var(--ink-3);
  font-size: var(--t-xs);
}
.summary {
  display: grid;
  gap: var(--s2);
  padding: var(--s4);
  background: var(--bg-field);
  border-radius: var(--r-m);
}
.summary > span {
  color: var(--ink-3);
  font-size: var(--t-xs);
  font-weight: var(--w-semibold);
  letter-spacing: 0.06em;
}
.summary strong {
  color: var(--ink);
  font-size: var(--t-2xl);
  font-weight: var(--w-medium);
  font-variant-numeric: tabular-nums;
}
.summary small {
  color: var(--ink-3);
  font-size: var(--t-s);
}
.note {
  border-top: 1px solid var(--rule-soft);
  padding-top: var(--s4);
}
@media (width <= 850px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (width <= 640px) {
  .panel {
    padding: var(--s4);
  }
}
</style>
