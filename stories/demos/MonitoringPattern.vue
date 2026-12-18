<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import SelectButton from 'primevue/selectbutton'
import { RefreshCw } from 'lucide-vue-next'
import {
  SgAlert,
  SgMark,
  SgPageHeader,
  SgSectionHeader,
  SgStat,
  SgSurface,
  SgTimeline,
  type MarkKind,
  type TimelineItem,
} from '@unas-ui/core'

const range = ref('15m')
const ranges = ['5m', '15m', '1h']
const updatedAt = ref('just now')
const tick = ref(0)

const metrics = ref({
  availability: 99.98,
  latency: 212,
  errorRate: 0.14,
  activeUsers: 1284,
})

const endpoints = ref([
  {
    id: 1,
    endpoint: 'GET /v1/projects',
    region: 'eu-west-1',
    latency: 184,
    errors: 0.08,
    status: 'Healthy',
  },
  {
    id: 2,
    endpoint: 'POST /v1/exports',
    region: 'eu-west-1',
    latency: 512,
    errors: 1.42,
    status: 'Degraded',
  },
  {
    id: 3,
    endpoint: 'GET /v1/session',
    region: 'us-east-1',
    latency: 96,
    errors: 0.02,
    status: 'Healthy',
  },
  {
    id: 4,
    endpoint: 'POST /v1/ingest',
    region: 'eu-central-1',
    latency: 238,
    errors: 0.31,
    status: 'Healthy',
  },
])

const incidents: TimelineItem[] = [
  {
    id: 'i1',
    title: 'Elevated latency on exports',
    description:
      'Export workers are queued behind a slow storage replica. Mitigation is in progress.',
    time: '10:24 UTC',
    datetime: '2026-12-14T10:24:00Z',
    status: 'Investigating',
    tone: 'warning',
  },
  {
    id: 'i2',
    title: 'Autoscaling policy updated',
    description: 'API workers now scale at 70% CPU instead of 80%.',
    time: '09:40 UTC',
    datetime: '2026-12-14T09:40:00Z',
    status: 'Completed',
    tone: 'success',
  },
  {
    id: 'i3',
    title: 'Scheduled database backup',
    description: 'Nightly snapshot completed in 3m 12s.',
    time: '03:00 UTC',
    datetime: '2026-12-14T03:00:00Z',
    status: 'Completed',
    tone: 'info',
  },
]

const services = [
  {
    id: 'api',
    name: 'API gateway',
    status: 'Operational',
    kind: 'done' as MarkKind,
    uptime: '99.99%',
  },
  {
    id: 'exports',
    name: 'Export workers',
    status: 'Degraded',
    kind: 'attn' as MarkKind,
    uptime: '99.62%',
  },
  {
    id: 'auth',
    name: 'Authentication',
    status: 'Operational',
    kind: 'done' as MarkKind,
    uptime: '99.98%',
  },
  {
    id: 'search',
    name: 'Search index',
    status: 'Operational',
    kind: 'done' as MarkKind,
    uptime: '99.97%',
  },
  {
    id: 'legacy',
    name: 'Legacy webhooks',
    status: 'Disabled',
    kind: 'off' as MarkKind,
    uptime: '—',
  },
]

const endpointStatus = (status: string): MarkKind =>
  status === 'Healthy' ? 'done' : status === 'Degraded' ? 'attn' : 'fault'

const degraded = computed(() => endpoints.value.some((e) => e.status === 'Degraded'))

let timer: ReturnType<typeof setInterval> | undefined

function refresh() {
  const jitter = (value: number, spread: number) =>
    Math.round((value + (Math.random() - 0.5) * spread) * 100) / 100
  metrics.value = {
    availability: 99.98,
    latency: Math.max(80, Math.round(jitter(metrics.value.latency, 22))),
    errorRate: Math.max(0.02, Math.round(jitter(metrics.value.errorRate, 0.06) * 100) / 100),
    activeUsers: Math.max(900, Math.round(jitter(metrics.value.activeUsers, 40))),
  }
  endpoints.value = endpoints.value.map((row) => ({
    ...row,
    latency: Math.max(40, Math.round(jitter(row.latency, 24))),
  }))
  tick.value += 1
  updatedAt.value = `update ${tick.value}`
}

onMounted(() => {
  timer = setInterval(refresh, 4000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="pattern-page">
    <SgPageHeader
      eyebrow="Patterns · monitoring"
      title="Service health"
      description="A supervision view combining live metrics, service status, endpoint latency and an incident timeline. Values update every few seconds from simulated data."
    >
      <template #actions>
        <SelectButton
          v-model="range"
          :options="ranges"
          :allow-empty="false"
          aria-label="Time range"
        />
        <Button label="Refresh" severity="secondary" rounded size="small" @click="refresh">
          <template #icon><RefreshCw :size="14" :stroke-width="1.7" aria-hidden="true" /></template>
        </Button>
      </template>
      <template #meta>
        <SgMark :kind="degraded ? 'attn' : 'done'">
          {{ degraded ? 'One degraded service' : 'All systems operational' }}
        </SgMark>
        <span class="sg-caption">Range {{ range }} · {{ updatedAt }}</span>
      </template>
    </SgPageHeader>

    <SgAlert
      v-if="degraded"
      tone="warning"
      :live="false"
      title="Elevated latency on exports"
      :dismissible="false"
    >
      Export jobs may take longer than usual. The team is investigating; other services are
      unaffected.
    </SgAlert>

    <div class="stat-grid" aria-live="off">
      <SgSurface material="solid" class="stat-card">
        <SgStat
          label="Availability"
          :value="metrics.availability.toFixed(2)"
          unit="%"
          delta="0.02%"
          delta-tone="positive"
          delta-label="over the last 30 days"
          hint="Monthly target 99.95%"
        />
      </SgSurface>
      <SgSurface material="solid" class="stat-card">
        <SgStat
          label="Median latency"
          :value="metrics.latency"
          unit="ms"
          delta="+18 ms"
          delta-tone="negative"
          trend="up"
          delta-label="compared with the previous hour"
          hint="p50 across regions"
        />
      </SgSurface>
      <SgSurface material="solid" class="stat-card">
        <SgStat
          label="Error rate"
          :value="metrics.errorRate.toFixed(2)"
          unit="%"
          delta="+0.04%"
          delta-tone="negative"
          trend="up"
          delta-label="over the selected range"
          hint="5xx responses"
        />
      </SgSurface>
      <SgSurface material="solid" class="stat-card">
        <SgStat
          label="Active users"
          :value="metrics.activeUsers.toLocaleString('en-US')"
          delta="3.1%"
          delta-tone="positive"
          delta-label="since the same time yesterday"
          hint="Sessions in the last 5 minutes"
        />
      </SgSurface>
    </div>

    <div class="monitor-grid">
      <SgSurface material="solid" as="section" class="card">
        <SgSectionHeader
          :level="2"
          title="Endpoint latency"
          description="p95 response time and error ratio per endpoint."
        />
        <div class="table-wrap">
          <DataTable :value="endpoints" data-key="id" size="small" class="monitor-table">
            <Column field="endpoint" header="Endpoint">
              <template #body="{ data }">
                <code class="sg-mono endpoint">{{ data.endpoint }}</code>
              </template>
            </Column>
            <Column field="region" header="Region" />
            <Column field="latency" header="p95" sortable>
              <template #body="{ data }">
                <span class="sg-numeric">{{ data.latency }} ms</span>
              </template>
            </Column>
            <Column field="errors" header="Errors">
              <template #body="{ data }">
                <span class="sg-numeric">{{ data.errors.toFixed(2) }}%</span>
              </template>
            </Column>
            <Column field="status" header="Status">
              <template #body="{ data }">
                <SgMark :kind="endpointStatus(data.status)">{{ data.status }}</SgMark>
              </template>
            </Column>
          </DataTable>
        </div>
      </SgSurface>

      <SgSurface material="solid" as="section" class="card">
        <SgSectionHeader
          :level="2"
          title="Monitored services"
          description="Current status and 30-day uptime."
        />
        <ul class="service-list">
          <li v-for="service in services" :key="service.id" class="service-row">
            <SgMark :kind="service.kind">{{ service.name }}</SgMark>
            <div class="service-meta">
              <span class="sg-caption">{{ service.status }}</span>
              <span class="sg-mono uptime">{{ service.uptime }}</span>
            </div>
          </li>
        </ul>
      </SgSurface>
    </div>

    <SgSurface material="solid" as="section" class="card">
      <SgSectionHeader
        :level="2"
        title="Recent events"
        description="Incidents, changes and scheduled operations in reverse chronological order."
      >
        <template #actions>
          <Button label="View audit log" severity="secondary" text size="small" />
        </template>
      </SgSectionHeader>
      <SgTimeline :items="incidents" label="Recent operational events" />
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

.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(210px, 100%), 1fr));
  gap: var(--s3);
}

.stat-card {
  padding: var(--s4);
}

.monitor-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: var(--s4);
  align-items: start;
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  padding: var(--s5);
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--rule-soft);
  border-radius: var(--r-m);
}

.monitor-table {
  min-width: 520px;
}

.endpoint {
  color: var(--ink);
  font-size: var(--t-xs);
  white-space: nowrap;
}

.service-list {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}

.service-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2);
  padding: var(--s3) 0;
  border-bottom: 1px solid var(--rule-soft);
}

.service-row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.service-meta {
  display: inline-flex;
  align-items: center;
  gap: var(--s3);
}

.uptime {
  color: var(--ink-3);
  font-size: var(--t-xs);
}

@media (width <= 900px) {
  .monitor-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (width <= 640px) {
  .card {
    padding: var(--s4);
  }
}
</style>
