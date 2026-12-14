<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import SelectButton from 'primevue/selectbutton'
import { FileText, Hammer, Wallet } from 'lucide-vue-next'
import { SgFact, SgIconChip, SgKbd, SgMark, SgSurface } from '@unas-ui/core'

const range = ref('Week')
const tasks = reactive([
  {
    id: 't1',
    title: 'Review the quarterly budget',
    meta: 'Finance · due today',
    done: false,
    icon: Wallet,
    late: false,
  },
  {
    id: 't2',
    title: 'Approve the updated floor plan',
    meta: 'Projects · due in 2 days',
    done: false,
    icon: Hammer,
    late: false,
  },
  {
    id: 't3',
    title: 'Verify the supplier invoice',
    meta: 'Documents · 2 days late',
    done: false,
    icon: FileText,
    late: true,
  },
])
const doneCount = computed(() => tasks.filter((task) => task.done).length)
const pending = computed(() => tasks.length - doneCount.value)
</script>

<template>
  <div class="pattern-page">
    <header class="pattern-head">
      <p class="sg-eyebrow">Patterns · dashboard</p>
      <h1 class="sg-title">Dashboards</h1>
      <p class="sg-lead">
        A calm overview composition: facts with provenance, shape-coded status marks, a small task
        queue and quiet navigation. Every value can be inspected for its source.
      </p>
      <div class="pattern-tools">
        <SelectButton
          v-model="range"
          :options="['Day', 'Week', 'Month']"
          :allow-empty="false"
          aria-label="Time range"
        />
        <span class="sg-meta">
          {{ pending }} pending · {{ doneCount }} done · press <SgKbd keys="mod+K" /> to search
        </span>
      </div>
    </header>

    <div class="dash-grid">
      <SgSurface material="solid" class="dash-card dash-figures">
        <h2 class="sg-heading">Key figures</h2>
        <div class="figure">
          <span class="sg-meta">Average temperature</span>
          <SgFact value="21.4" unit="°C" status="verified" source="Sensor A" size="l" />
        </div>
        <div class="figure">
          <span class="sg-meta">Monthly consumption</span>
          <SgFact value="5900" unit="kWh" status="toverify" source="Manual entry" size="l" />
        </div>
        <div class="figure">
          <span class="sg-meta">Projected saving</span>
          <SgFact value="45" unit="k€" status="hypothesis" source="Projection model" size="l" />
        </div>
      </SgSurface>

      <SgSurface material="solid" class="dash-card">
        <h2 class="sg-heading">Health</h2>
        <div class="dash-marks">
          <SgMark kind="done">Backups up to date</SgMark>
          <SgMark kind="attn">Two approvals waiting</SgMark>
          <SgMark kind="hyp">Capacity is estimated</SgMark>
          <SgMark kind="fault">One export failed</SgMark>
          <SgMark kind="off">Legacy connector disabled</SgMark>
        </div>
      </SgSurface>

      <SgSurface material="solid" class="dash-card dash-tasks">
        <div class="dash-card-head">
          <h2 class="sg-heading">To do</h2>
          <Button label="Add task" size="small" severity="secondary" rounded />
        </div>
        <ul class="task-list">
          <li v-for="task in tasks" :key="task.id" class="task-row" :class="{ done: task.done }">
            <Checkbox v-model="task.done" binary :input-id="`dash-${task.id}`" />
            <SgIconChip :size="28" :tone="task.done ? 'neutral' : 'ink'">
              <component :is="task.icon" :size="15" :stroke-width="1.6" />
            </SgIconChip>
            <label :for="`dash-${task.id}`" class="task-main">
              <span class="task-title">{{ task.title }}</span>
              <span class="task-meta">{{ task.meta }}</span>
            </label>
            <span v-if="task.late && !task.done" class="task-late">Late</span>
          </li>
        </ul>
      </SgSurface>
    </div>
  </div>
</template>

<style scoped>
.pattern-page {
  display: flex;
  flex-direction: column;
  gap: 22px;
  max-width: 1180px;
}

.pattern-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pattern-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 18px;
  margin-top: 4px;
}

.dash-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.dash-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px 22px;
}

.dash-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.figure {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 10px;
  border-top: 1px solid var(--rule-soft);
}

.figure:first-of-type {
  border-top: 0;
  padding-top: 0;
}

.dash-marks {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.dash-tasks {
  grid-column: span 2;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.task-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 8px;
  border-radius: 12px;
}

.task-row:hover {
  background: var(--sg-well);
}

.task-row.done .task-title {
  color: var(--ink-3);
  text-decoration: line-through;
}

.task-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  cursor: pointer;
}

.task-title {
  font-size: var(--t-m);
  font-weight: 550;
}

.task-meta {
  color: var(--ink-3);
  font-size: 12px;
}

.task-late {
  margin-left: auto;
  color: var(--attn);
  font-size: 12px;
  font-weight: 600;
}

@media (width <= 760px) {
  .dash-tasks {
    grid-column: auto;
  }
}
</style>
