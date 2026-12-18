<script setup lang="ts">
// Interactive node diagram: positioned, selectable nodes (v-model = selected id) joined by edges with optional
// animated flow, keyboard dragging (arrow keys) when `editable`, and zoom controls. Coordinates are percentages.
import { computed, ref, useId } from 'vue'
import type { DiagramNode, DiagramEdge } from '../types'

const props = withDefaults(
  defineProps<{
    label: string
    nodes: DiagramNode[]
    edges: DiagramEdge[]
    modelValue?: string | null
    animated?: boolean
    editable?: boolean
    zoomControls?: boolean
    instructions?: string
    zoomInLabel?: string
    zoomOutLabel?: string
    resetZoomLabel?: string
  }>(),
  {
    modelValue: null,
    animated: false,
    editable: false,
    zoomControls: false,
    instructions: 'Use arrow keys to move this node. Hold Shift to move further.',
    zoomInLabel: 'Zoom in',
    zoomOutLabel: 'Zoom out',
    resetZoomLabel: 'Reset zoom',
  },
)
const emit = defineEmits<{
  'update:modelValue': [id: string]
  select: [id: string]
  move: [position: { id: string; x: number; y: number }]
}>()
const canvas = ref<HTMLElement | null>(null)
const instructionId = useId()
const zoom = ref(1)
let drag: {
  id: string
  pointerId: number
  startX: number
  startY: number
  x: number
  y: number
} | null = null
function move(id: string, x: number, y: number, element: HTMLElement) {
  const bounds = canvas.value?.getBoundingClientRect()
  const nodeBounds = element.getBoundingClientRect()
  const marginX = bounds?.width ? Math.min(50, (nodeBounds.width / bounds.width) * 50) : 0
  const marginY = bounds?.height ? Math.min(50, (nodeBounds.height / bounds.height) * 50) : 0
  emit('move', {
    id,
    x: Math.max(marginX, Math.min(100 - marginX, x)),
    y: Math.max(marginY, Math.min(100 - marginY, y)),
  })
}
function pointerDown(event: PointerEvent, node: DiagramNode) {
  if (!props.editable || event.button !== 0) return
  drag = {
    id: node.id,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    x: node.x,
    y: node.y,
  }
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}
function pointerMove(event: PointerEvent) {
  if (!drag || drag.pointerId !== event.pointerId || !canvas.value) return
  const rect = canvas.value.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  move(
    drag.id,
    drag.x + ((event.clientX - drag.startX) / rect.width) * 100,
    drag.y + ((event.clientY - drag.startY) / rect.height) * 100,
    event.currentTarget as HTMLElement,
  )
}
function pointerEnd(event: PointerEvent) {
  if (drag?.pointerId === event.pointerId) drag = null
}
function keyMove(event: KeyboardEvent, node: DiagramNode) {
  if (!props.editable) return
  const direction: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }
  const delta = direction[event.key]
  if (!delta) return
  event.preventDefault()
  const step = event.shiftKey ? 5 : 1
  move(
    node.id,
    node.x + delta[0] * step,
    node.y + delta[1] * step,
    event.currentTarget as HTMLElement,
  )
}
function changeZoom(delta: number) {
  zoom.value = Math.max(0.75, Math.min(2, Math.round((zoom.value + delta) * 100) / 100))
}
const paths = computed(() => {
  const nodes = new Map(props.nodes.map((node) => [node.id, node]))
  return props.edges.flatMap((edge) => {
    const from = nodes.get(edge.from)
    const to = nodes.get(edge.to)
    if (!from || !to || ![from.x, from.y, to.x, to.y].every(Number.isFinite)) return []
    const x1 = from.x * 10,
      y1 = from.y * 4,
      x2 = to.x * 10,
      y2 = to.y * 4
    const middle = (x1 + x2) / 2
    return [
      {
        ...edge,
        fromLabel: from.label,
        toLabel: to.label,
        d: `M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`,
      },
    ]
  })
})
function select(id: string) {
  emit('update:modelValue', id)
  emit('select', id)
}
</script>

<template>
  <div class="sg-diagram-wrap">
    <div v-if="zoomControls" class="diagram-toolbar" role="group" :aria-label="label">
      <button
        type="button"
        :aria-label="zoomOutLabel"
        :disabled="zoom <= 0.75"
        @click="changeZoom(-0.25)"
      >
        −
      </button>
      <button type="button" :aria-label="resetZoomLabel" @click="zoom = 1">
        {{ Math.round(zoom * 100) }}%
      </button>
      <button
        type="button"
        :aria-label="zoomInLabel"
        :disabled="zoom >= 2"
        @click="changeZoom(0.25)"
      >
        +
      </button>
    </div>
    <p v-if="editable" :id="instructionId" class="sg-visually-hidden">{{ instructions }}</p>
    <div class="sg-diagram-scroll">
      <ul class="sg-visually-hidden">
        <li v-for="edge in paths" :key="edge.id">
          {{ edge.reverse ? edge.toLabel : edge.fromLabel }} →
          {{ edge.reverse ? edge.fromLabel : edge.toLabel }}
        </li>
      </ul>
      <div
        ref="canvas"
        class="sg-diagram"
        role="group"
        :aria-label="label"
        :style="{ '--diagram-zoom': zoom }"
      >
        <svg class="wires" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
          <g v-for="edge in paths" :key="edge.id">
            <path :d="edge.d" class="wire-base" />
            <path
              :d="edge.d"
              class="wire-flow"
              :class="{ animated: animated && edge.active !== false, reverse: edge.reverse }"
            />
          </g>
        </svg>
        <button
          v-for="node in nodes"
          :key="node.id"
          class="diagram-node"
          :style="{ left: `${node.x}%`, top: `${node.y}%` }"
          type="button"
          :aria-pressed="modelValue === node.id"
          :aria-describedby="editable ? instructionId : undefined"
          :class="{ selected: modelValue === node.id, editable }"
          @pointerdown="pointerDown($event, node)"
          @pointermove="pointerMove"
          @pointerup="pointerEnd"
          @pointercancel="pointerEnd"
          @keydown="keyMove($event, node)"
          @click="select(node.id)"
        >
          <span class="node-icon" aria-hidden="true"
            ><slot name="icon" :node="node">{{ node.label.slice(0, 1) }}</slot></span
          >
          <span class="node-label">{{ node.label }}</span>
          <span v-if="node.description" class="node-description">{{ node.description }}</span>
          <span v-if="node.value" class="node-value">{{ node.value }}</span>
          <span v-if="node.status" class="node-status">{{ node.status }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sg-diagram-scroll {
  min-width: 0;
  overflow-x: auto;
  border: 1px solid var(--rule-soft);
  border-radius: var(--r-l);
}
.diagram-toolbar {
  display: flex;
  justify-content: flex-end;
  gap: var(--s1);
  margin-bottom: var(--s2);
}
.diagram-toolbar button {
  min-width: 36px;
  min-height: 36px;
  padding: 0 var(--s2);
  border: 1px solid var(--rule);
  border-radius: var(--r-s);
  color: var(--ink);
  background: var(--sg-solid);
  font: inherit;
  font-size: var(--t-s);
  cursor: pointer;
}
.diagram-toolbar button:hover:not(:disabled) {
  border-color: var(--accent);
}
.diagram-toolbar button:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}
.diagram-toolbar button:disabled {
  opacity: 0.45;
  cursor: default;
}
.sg-diagram {
  position: relative;
  width: calc(max(720px, 100%) * var(--diagram-zoom, 1));
  aspect-ratio: 5 / 2;
  overflow: hidden;
  background-color: var(--bg-canvas);
  background-image: radial-gradient(var(--rule) 1px, transparent 1px);
  background-size: 20px 20px;
}
.diagram-node.editable {
  touch-action: none;
  cursor: grab;
}
.diagram-node.editable:active {
  cursor: grabbing;
}
.wires {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.wire-base,
.wire-flow {
  fill: none;
  vector-effect: non-scaling-stroke;
}
.wire-base {
  stroke: var(--accent-border);
  stroke-width: 2;
}
.wire-flow {
  stroke: var(--accent);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 4 22;
  opacity: 0.65;
}
.wire-flow.animated {
  animation: flow 1.4s linear infinite;
}
.wire-flow.reverse {
  animation-direction: reverse;
}
@keyframes flow {
  to {
    stroke-dashoffset: -26;
  }
}
.diagram-node {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s1);
  width: 150px;
  min-height: 158px;
  padding: var(--s4) var(--s3);
  border: 1px solid var(--rule);
  border-radius: var(--r-l);
  color: var(--ink);
  background: var(--sg-solid);
  box-shadow: var(--sg-solid-shadow);
  cursor: pointer;
  text-align: center;
  transition:
    border-color var(--m-base) var(--ease),
    box-shadow var(--m-base) var(--ease);
}
.diagram-node:hover,
.diagram-node.selected {
  border-color: var(--accent);
  box-shadow:
    0 0 0 1px var(--accent),
    0 10px 24px -16px var(--accent);
}
.diagram-node:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 4px;
}
.node-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  margin-bottom: var(--s1);
  border-radius: var(--r-m);
  background: var(--accent-subtle);
  color: var(--accent);
}
.node-label {
  font-size: var(--t-s);
  font-weight: var(--w-semibold);
}
.node-description {
  color: var(--ink-3);
  font-size: var(--t-xs);
}
.node-value {
  color: var(--ink);
  font-size: var(--t-l);
  font-weight: var(--w-semibold);
  font-variant-numeric: tabular-nums;
}
.node-status {
  color: var(--ink-3);
  font-size: var(--t-xs);
}
@media (prefers-reduced-motion: reduce) {
  .wire-flow.animated {
    animation: none;
  }
  .diagram-node {
    transition: none;
  }
}
.sg-reduce-motion .wire-flow.animated {
  animation: none;
}
</style>
