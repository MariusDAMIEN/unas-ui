<script setup lang="ts">
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Popover from 'primevue/popover'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
import { Bell, ListChecks, Plus, Search, Thermometer, Users, Zap } from 'lucide-vue-next'
import {
  SgEmptyState,
  SgFact,
  SgIconChip,
  SgMark,
  SgPageHeader,
  SgSectionHeader,
  SgStat,
  SgSurface,
  type MarkKind,
} from '@unas-ui/core'

const range = ref('Week')
const ranges = ['Day', 'Week', 'Month']

const charts: Record<string, { label: string; value: number }[]> = {
  Day: [
    { label: '00', value: 120 },
    { label: '04', value: 96 },
    { label: '08', value: 280 },
    { label: '12', value: 410 },
    { label: '16', value: 360 },
    { label: '20', value: 215 },
  ],
  Week: [
    { label: 'Mon', value: 640 },
    { label: 'Tue', value: 720 },
    { label: 'Wed', value: 680 },
    { label: 'Thu', value: 810 },
    { label: 'Fri', value: 760 },
    { label: 'Sat', value: 420 },
    { label: 'Sun', value: 390 },
  ],
  Month: [
    { label: 'W1', value: 2840 },
    { label: 'W2', value: 3120 },
    { label: 'W3', value: 2960 },
    { label: 'W4', value: 3410 },
  ],
}

const chart = computed(() => charts[range.value] ?? charts.Week!)
const chartMax = computed(() => Math.max(...chart.value.map((point) => point.value)))
const chartTotal = computed(() => chart.value.reduce((sum, point) => sum + point.value, 0))
const chartSummary = computed(
  () =>
    `Consumption for ${range.value.toLowerCase()}: ${chart.value
      .map((point) => `${point.label} ${point.value.toLocaleString('en-US')} kWh`)
      .join(', ')}.`,
)

interface Activity {
  id: number
  project: string
  domain: string
  action: string
  owner: string
  updated: string
}

const activities: Activity[] = [
  {
    id: 1,
    project: 'Atlas',
    domain: 'Design',
    action: 'Design tokens updated',
    owner: 'Maya Lin',
    updated: '12 min ago',
  },
  {
    id: 2,
    project: 'Boreal',
    domain: 'Engineering',
    action: 'Export completed',
    owner: 'Noah Berger',
    updated: '38 min ago',
  },
  {
    id: 3,
    project: 'Cinder',
    domain: 'Operations',
    action: 'Approval requested',
    owner: 'Ines Roux',
    updated: '1 h ago',
  },
  {
    id: 4,
    project: 'Delta',
    domain: 'Research',
    action: 'Interview notes added',
    owner: 'Liam Chen',
    updated: '2 h ago',
  },
  {
    id: 5,
    project: 'Fjord',
    domain: 'Design',
    action: 'Playbook published',
    owner: 'Maya Lin',
    updated: 'Yesterday',
  },
]

const search = ref('')
const domain = ref<string | null>(null)
const domains = ['Design', 'Engineering', 'Operations', 'Research']

const filteredActivity = computed(() =>
  activities.filter((row) => {
    const term = search.value.trim().toLowerCase()
    const matchesTerm =
      !term || `${row.project} ${row.action} ${row.owner}`.toLowerCase().includes(term)
    const matchesDomain = !domain.value || row.domain === domain.value
    return matchesTerm && matchesDomain
  }),
)

const statusKind = (action: string): MarkKind =>
  action.includes('requested')
    ? 'attn'
    : action.includes('completed') || action.includes('published')
      ? 'done'
      : 'hyp'

const notifications = [
  {
    id: 'n1',
    title: 'Approval requested on Cinder',
    time: '1 h ago',
    status: 'Action needed',
    tone: 'warning' as const,
  },
  {
    id: 'n2',
    title: 'Export finished for Boreal',
    time: '38 min ago',
    status: 'Completed',
    tone: 'success' as const,
  },
  {
    id: 'n3',
    title: 'Atlas tokens were published',
    time: '12 min ago',
    status: 'Updated',
    tone: 'info' as const,
  },
]

const notificationsOpen = ref(false)
const notificationsRef = ref<InstanceType<typeof Popover> | null>(null)

function toggleNotifications(event: Event) {
  notificationsOpen.value = !notificationsOpen.value
  notificationsRef.value?.toggle(event)
}

function clearFilters() {
  search.value = ''
  domain.value = null
}
</script>

<template>
  <div class="pattern-page">
    <SgPageHeader
      eyebrow="Patterns · dashboard"
      title="Overview"
      description="A calm operations dashboard: key figures, consumption trend, provenance-aware facts and a filterable activity table."
    >
      <template #actions>
        <Button
          severity="secondary"
          rounded
          size="small"
          :aria-label="`Notifications, ${notifications.length} unread`"
          :aria-expanded="notificationsOpen"
          @click="toggleNotifications"
        >
          <template #icon><Bell :size="15" :stroke-width="1.6" aria-hidden="true" /></template>
        </Button>
        <Button label="New project" rounded size="small">
          <template #icon><Plus :size="15" :stroke-width="1.6" aria-hidden="true" /></template>
        </Button>
      </template>
      <template #meta>
        <SelectButton
          v-model="range"
          :options="ranges"
          :allow-empty="false"
          aria-label="Time range"
        />
      </template>
    </SgPageHeader>

    <Popover ref="notificationsRef" :dismissable="true">
      <div class="notif-panel">
        <h2 class="notif-title">Notifications</h2>
        <ul class="notif-list">
          <li v-for="item in notifications" :key="item.id" class="notif-item">
            <span class="notif-dot" :data-tone="item.tone" aria-hidden="true" />
            <div class="notif-copy">
              <span class="notif-text">{{ item.title }}</span>
              <span class="sg-caption">{{ item.status }} · {{ item.time }}</span>
            </div>
          </li>
        </ul>
        <Button label="Mark all as read" severity="secondary" text size="small" fluid />
      </div>
    </Popover>

    <SgSurface material="solid" as="section" class="figures-card" aria-label="Key figures">
      <div class="stat-grid">
        <div class="stat-item">
          <SgIconChip :size="32" tone="strong"
            ><Thermometer :size="15" :stroke-width="1.6"
          /></SgIconChip>
          <SgStat
            label="Average temperature"
            value="21.4"
            unit="°C"
            delta="0.6°C"
            delta-tone="positive"
            delta-label="compared with last week"
            hint="Verified by Sensor A"
          />
        </div>
        <div class="stat-item">
          <SgIconChip :size="32" tone="strong"><Zap :size="15" :stroke-width="1.6" /></SgIconChip>
          <SgStat
            label="Monthly consumption"
            :value="chartTotal.toLocaleString('en-US')"
            unit="kWh"
            delta="4.2%"
            delta-tone="negative"
            delta-label="compared with the previous period"
            hint="Based on manual readings"
          />
        </div>
        <div class="stat-item">
          <SgIconChip :size="32" tone="strong"
            ><ListChecks :size="15" :stroke-width="1.6"
          /></SgIconChip>
          <SgStat
            label="Open tasks"
            value="3"
            hint="1 task is late"
            delta="1 resolved"
            delta-tone="positive"
            delta-label="since yesterday"
          />
        </div>
        <div class="stat-item">
          <SgIconChip :size="32" tone="strong"><Users :size="15" :stroke-width="1.6" /></SgIconChip>
          <SgStat
            label="Active members"
            value="8"
            hint="Across 2 workspaces"
            delta="No change"
            delta-tone="neutral"
          />
        </div>
      </div>
    </SgSurface>

    <div class="dash-grid">
      <SgSurface material="solid" as="section" class="card chart-card">
        <SgSectionHeader
          :level="2"
          title="Consumption"
          :description="`${chartTotal.toLocaleString('en-US')} kWh over the selected ${range.toLowerCase()}`"
        />
        <figure class="chart-figure">
          <div class="chart" role="img" :aria-label="chartSummary">
            <div v-for="point in chart" :key="point.label" class="bar-col">
              <span class="bar-value sg-numeric">{{ point.value }}</span>
              <span
                class="bar"
                :style="{ height: `${Math.max(6, Math.round((point.value / chartMax) * 100))}%` }"
              />
              <span class="bar-label">{{ point.label }}</span>
            </div>
          </div>
          <figcaption class="sg-caption chart-caption">
            Values in kWh. Data is illustrative; the chart exposes a text summary to assistive
            technologies.
          </figcaption>
        </figure>
      </SgSurface>

      <SgSurface material="solid" as="section" class="card">
        <SgSectionHeader
          :level="2"
          title="Health & provenance"
          description="Status marks and facts that always show their source."
        />
        <div class="marks">
          <SgMark kind="done">Backups up to date</SgMark>
          <SgMark kind="attn">Two approvals waiting</SgMark>
          <SgMark kind="hyp">Capacity is estimated</SgMark>
          <SgMark kind="fault">One export failed</SgMark>
          <SgMark kind="off">Legacy connector disabled</SgMark>
        </div>
        <hr class="sg-divider" />
        <div class="facts">
          <div class="fact-row">
            <span class="sg-meta">Average temperature</span>
            <SgFact value="21.4" unit="°C" status="verified" source="Sensor A" size="l" />
          </div>
          <div class="fact-row">
            <span class="sg-meta">Monthly consumption</span>
            <SgFact value="5900" unit="kWh" status="toverify" source="Manual entry" size="l" />
          </div>
          <div class="fact-row">
            <span class="sg-meta">Projected saving</span>
            <SgFact value="45" unit="k€" status="hypothesis" source="Projection model" size="l" />
          </div>
        </div>
      </SgSurface>
    </div>

    <SgSurface material="solid" as="section" class="card">
      <SgSectionHeader
        :level="2"
        title="Recent activity"
        description="Search and filter the latest changes across projects."
      >
        <template #actions>
          <IconField class="activity-search">
            <InputIcon>
              <Search :size="14" :stroke-width="1.7" aria-hidden="true" />
            </InputIcon>
            <InputText
              v-model="search"
              placeholder="Search activity"
              aria-label="Search activity"
            />
          </IconField>
          <Select
            v-model="domain"
            :options="domains"
            placeholder="All domains"
            show-clear
            aria-label="Filter activity by domain"
            class="activity-select"
          />
        </template>
      </SgSectionHeader>

      <div v-if="filteredActivity.length" class="table-wrap">
        <DataTable :value="filteredActivity" data-key="id" size="small" class="activity-table">
          <Column field="project" header="Project" />
          <Column field="action" header="Action">
            <template #body="{ data }">
              <div class="action-cell">
                <SgMark :kind="statusKind(data.action)">{{ data.action }}</SgMark>
              </div>
            </template>
          </Column>
          <Column field="domain" header="Domain" />
          <Column field="owner" header="Owner" />
          <Column field="updated" header="Updated" />
        </DataTable>
      </div>
      <SgEmptyState
        v-else
        title="No activity matches"
        description="Try another search term or clear the domain filter."
      >
        <template #actions>
          <Button
            label="Clear filters"
            severity="secondary"
            rounded
            size="small"
            @click="clearFilters"
          />
        </template>
      </SgEmptyState>
    </SgSurface>
  </div>
</template>

<style scoped>
.pattern-page {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  max-width: 1180px;
}

.figures-card {
  padding: var(--s4);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--s4);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
  min-width: 0;
  padding: 0 var(--s4);
  border-left: 1px solid var(--rule-soft);
}

.stat-item:first-child {
  padding-left: 0;
  border-left: 0;
}

.dash-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: var(--s4);
  align-items: start;
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  padding: var(--s5);
}

.chart-figure {
  display: flex;
  flex-direction: column;
  gap: var(--s2);
  margin: 0;
}

.chart {
  display: grid;
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-flow: column;
  align-items: end;
  gap: var(--s2);
  height: 200px;
  padding-top: var(--s5);
}

.bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: var(--s1);
  height: 100%;
  min-width: 0;
}

.bar-value {
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.bar {
  width: min(100%, 38px);
  min-height: 6px;
  border-radius: var(--r-s) var(--r-s) 4px 4px;
  background: var(--chart-1);
  transition: height var(--m-slow) var(--ease);
}

.bar-label {
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.chart-caption {
  margin-top: var(--s1);
}

.marks {
  display: flex;
  flex-direction: column;
  gap: var(--s2);
}

.facts {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
}

.fact-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--s2);
}

.notif-panel {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
  width: min(320px, calc(100vw - 48px));
}

.notif-title {
  font-size: var(--t-m);
  font-weight: var(--w-semibold);
  color: var(--ink);
}

.notif-list {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.notif-item {
  display: flex;
  align-items: flex-start;
  gap: var(--s2);
}

.notif-dot {
  width: 8px;
  height: 8px;
  margin-top: 6px;
  border-radius: 50%;
  background: var(--ink-3);
}

.notif-dot[data-tone='warning'] {
  background: var(--attn-mark);
}

.notif-dot[data-tone='success'] {
  background: var(--success);
}

.notif-dot[data-tone='info'] {
  background: var(--info);
}

.notif-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.notif-text {
  color: var(--ink);
  font-size: var(--t-s);
  font-weight: var(--w-label);
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--rule-soft);
  border-radius: var(--r-m);
}

.activity-search {
  width: 190px;
}

.activity-select {
  width: 170px;
}

.activity-table {
  min-width: 620px;
}

.action-cell {
  display: inline-flex;
}

@media (width <= 1000px) {
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .stat-item:nth-child(3) {
    padding-left: 0;
    border-left: 0;
  }

  .stat-item:nth-child(n + 3) {
    padding-top: var(--s4);
    border-top: 1px solid var(--rule-soft);
  }
}

@media (width <= 860px) {
  .dash-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (width <= 640px) {
  .stat-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .stat-item,
  .stat-item:nth-child(3) {
    padding: var(--s4) 0 0;
    border-left: 0;
    border-top: 1px solid var(--rule-soft);
  }

  .stat-item:first-child {
    padding-top: 0;
    border-top: 0;
  }

  .card {
    padding: var(--s4);
  }

  .activity-search,
  .activity-select {
    width: 100%;
  }
}
</style>
