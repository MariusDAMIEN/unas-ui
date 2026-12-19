<script setup lang="ts">
// A tool / function call made by an agent: name, status, duration, arguments and result. Collapsible through a
// disclosure button (aria-expanded/aria-controls); status changes are announced politely. Arguments are shown as
// formatted JSON; the result is a slot so any renderer can be used.
import { computed, ref, useId, watch } from 'vue'
import {
  ChevronRight,
  CircleCheck,
  CircleDashed,
  CircleSlash,
  LoaderCircle,
  OctagonAlert,
  Wrench,
} from 'lucide-vue-next'
import type { ToolCallStatus } from '../types'

const props = withDefaults(
  defineProps<{
    name: string
    status?: ToolCallStatus
    /** Arguments object (JSON-serialisable) or a preformatted string. */
    args?: unknown
    /** Duration in ms. */
    duration?: number
    defaultOpen?: boolean
    statusLabels?: Partial<Record<ToolCallStatus, string>>
    argsLabel?: string
    resultLabel?: string
  }>(),
  {
    status: 'pending',
    args: undefined,
    duration: undefined,
    defaultOpen: false,
    statusLabels: () => ({}),
    argsLabel: 'Arguments',
    resultLabel: 'Result',
  },
)

const LABELS: Record<ToolCallStatus, string> = {
  pending: 'Queued',
  running: 'Running',
  success: 'Done',
  error: 'Failed',
  cancelled: 'Cancelled',
}
const ICONS = {
  pending: CircleDashed,
  running: LoaderCircle,
  success: CircleCheck,
  error: OctagonAlert,
  cancelled: CircleSlash,
}

const uid = useId()
const open = ref(props.defaultOpen || props.status === 'error')
watch(
  () => props.status,
  (status) => {
    if (status === 'error') open.value = true
  },
)

const statusText = computed(() => props.statusLabels[props.status] ?? LABELS[props.status])
const durationText = computed(() => {
  if (props.duration === undefined) return ''
  return props.duration < 1000
    ? `${Math.round(props.duration)} ms`
    : `${(props.duration / 1000).toFixed(1)} s`
})
const argsText = computed(() => {
  if (props.args === undefined) return ''
  if (typeof props.args === 'string') return props.args
  try {
    return JSON.stringify(props.args, null, 2)
  } catch {
    return String(props.args)
  }
})
</script>

<template>
  <section class="sg-tool-call sg-mat sg-mat--solid sg-depth-1" :data-status="status">
    <h4 class="head">
      <button
        type="button"
        class="toggle"
        :aria-expanded="open"
        :aria-controls="`${uid}-panel`"
        @click="open = !open"
      >
        <ChevronRight :size="14" class="chevron" aria-hidden="true" />
        <Wrench :size="14" class="tool-icon" aria-hidden="true" />
        <span class="name">{{ name }}</span>
        <span class="status" role="status">
          <component :is="ICONS[status]" :size="14" class="status-icon" aria-hidden="true" />
          {{ statusText }}
        </span>
        <span v-if="durationText" class="duration sg-numeric">{{ durationText }}</span>
      </button>
    </h4>
    <div v-show="open" :id="`${uid}-panel`" class="panel">
      <div v-if="argsText" class="block">
        <p class="block-label">{{ argsLabel }}</p>
        <pre class="code">{{ argsText }}</pre>
      </div>
      <div v-if="$slots.default" class="block">
        <p class="block-label">{{ resultLabel }}</p>
        <div class="result"><slot /></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.sg-tool-call {
  border-radius: var(--r-m);
  font-size: var(--t-s);
}

.head {
  margin: 0;
  font: inherit;
}

.toggle {
  display: flex;
  align-items: center;
  gap: var(--s2);
  width: 100%;
  padding: var(--s2) var(--s3);
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: var(--ink);
  font: inherit;
  text-align: start;
  cursor: pointer;
}

.toggle:hover {
  background: var(--bg-hover);
}

.toggle:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: calc(var(--focus-ring-width) * -1);
}

.chevron {
  flex: none;
  color: var(--ink-3);
  transition: rotate var(--spring-snappy-duration) var(--spring-snappy);
}

[dir='rtl'] .chevron {
  scale: -1 1;
}

[aria-expanded='true'] .chevron {
  rotate: 90deg;
}

.tool-icon {
  flex: none;
  color: var(--ink-3);
}

.name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-family: var(--f-mono);
  font-size: var(--t-xs);
  font-weight: var(--w-semibold);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: var(--s1);
  color: var(--ink-2);
  font-size: var(--t-xs);
}

[data-status='success'] .status-icon {
  color: var(--success);
}

[data-status='error'] .status {
  color: var(--fault);
}

[data-status='running'] .status-icon {
  color: var(--now);
  animation: sg-spin 1s linear infinite;
}

:root.sg-motion-static .status-icon,
:root.sg-reduce-motion .status-icon {
  animation: none;
}

.duration {
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.panel {
  display: grid;
  gap: var(--s3);
  padding: 0 var(--s3) var(--s3);
}

.block-label {
  margin: 0 0 var(--s1);
  color: var(--ink-3);
  font-size: var(--t-2xs);
  font-weight: var(--w-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
}

.code {
  max-height: 240px;
  margin: 0;
  overflow: auto;
  padding: var(--s2) var(--s3);
  border-radius: var(--r-s);
  background: var(--sg-well);
  color: var(--ink-2);
  font-family: var(--f-mono);
  font-size: var(--t-xs);
  line-height: 1.55;
}

.result {
  color: var(--ink-2);
}
</style>
