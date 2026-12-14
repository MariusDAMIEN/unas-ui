<script setup lang="ts">
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import Dialog from 'primevue/dialog'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import { Archive, Download, Plus, Search, SearchX } from 'lucide-vue-next'
import {
  SgAlert,
  SgDescriptionList,
  SgEmptyState,
  SgMark,
  SgPageHeader,
  SgSectionHeader,
  SgStat,
  SgSurface,
  type MarkKind,
} from '@unas-ui/core'

interface Project {
  id: number
  name: string
  description: string
  domain: string
  status: 'Active' | 'Review' | 'Archived'
  owner: string
  updated: string
  records: number
}

const projects = ref<Project[]>([
  {
    id: 1,
    name: 'Atlas',
    description: 'Design system rollout across product teams',
    domain: 'Design',
    status: 'Active',
    owner: 'Maya Lin',
    updated: 'Today',
    records: 1284,
  },
  {
    id: 2,
    name: 'Boreal',
    description: 'Billing and usage analytics migration',
    domain: 'Engineering',
    status: 'Active',
    owner: 'Noah Berger',
    updated: 'Yesterday',
    records: 942,
  },
  {
    id: 3,
    name: 'Cinder',
    description: 'Warehouse inventory reconciliation',
    domain: 'Operations',
    status: 'Review',
    owner: 'Ines Roux',
    updated: '2 days ago',
    records: 356,
  },
  {
    id: 4,
    name: 'Delta',
    description: 'Customer interviews and synthesis',
    domain: 'Research',
    status: 'Review',
    owner: 'Liam Chen',
    updated: '3 days ago',
    records: 78,
  },
  {
    id: 5,
    name: 'Ember',
    description: 'Legacy export archive',
    domain: 'Operations',
    status: 'Archived',
    owner: 'Sofia Marin',
    updated: 'Last week',
    records: 2041,
  },
  {
    id: 6,
    name: 'Fjord',
    description: 'Regional launch playbook',
    domain: 'Design',
    status: 'Active',
    owner: 'Maya Lin',
    updated: '2 weeks ago',
    records: 512,
  },
  {
    id: 7,
    name: 'Grove',
    description: 'Sustainability reporting dataset',
    domain: 'Research',
    status: 'Active',
    owner: 'Liam Chen',
    updated: '3 weeks ago',
    records: 319,
  },
])

const search = ref('')
const domain = ref<string | null>(null)
const status = ref<string | null>(null)
const selection = ref<Project[]>([])
const opened = ref<Project | null>(null)
const openDialog = ref(false)
const archivedCount = ref(0)

const domains = ['Design', 'Engineering', 'Operations', 'Research']
const statuses = ['Active', 'Review', 'Archived']

const filtered = computed(() =>
  projects.value.filter((project) => {
    const matchesSearch =
      !search.value.trim() ||
      `${project.name} ${project.description} ${project.owner}`
        .toLowerCase()
        .includes(search.value.trim().toLowerCase())
    const matchesDomain = !domain.value || project.domain === domain.value
    const matchesStatus = !status.value || project.status === status.value
    return matchesSearch && matchesDomain && matchesStatus
  }),
)

const activeCount = computed(() => projects.value.filter((p) => p.status === 'Active').length)
const reviewCount = computed(() => projects.value.filter((p) => p.status === 'Review').length)
const totalRecords = computed(() => projects.value.reduce((sum, p) => sum + p.records, 0))

const hasFilters = computed(() => !!(search.value.trim() || domain.value || status.value))

const statusKind: Record<Project['status'], MarkKind> = {
  Active: 'done',
  Review: 'attn',
  Archived: 'off',
}

function markKind(status: string): MarkKind {
  return statusKind[status as Project['status']] ?? 'off'
}

function clearFilters() {
  search.value = ''
  domain.value = null
  status.value = null
}

function openProject(project: Project) {
  opened.value = project
  openDialog.value = true
}

function archiveSelection() {
  const ids = new Set(selection.value.map((p) => p.id))
  projects.value = projects.value.map((p) => (ids.has(p.id) ? { ...p, status: 'Archived' } : p))
  archivedCount.value += ids.size
  selection.value = []
}

function removeSelection() {
  const ids = new Set(selection.value.map((p) => p.id))
  projects.value = projects.value.filter((p) => !ids.has(p.id))
  selection.value = []
}
</script>

<template>
  <div class="pattern-page">
    <SgPageHeader
      eyebrow="Patterns · data management"
      title="Projects"
      description="Search, filter, select and act on records. The table keeps selection state while filtering and falls back to an explicit empty state when nothing matches."
    >
      <template #actions>
        <Button label="Export" severity="secondary" rounded size="small">
          <template #icon><Download :size="15" :stroke-width="1.6" aria-hidden="true" /></template>
        </Button>
        <Button label="New project" rounded size="small">
          <template #icon><Plus :size="15" :stroke-width="1.6" aria-hidden="true" /></template>
        </Button>
      </template>
    </SgPageHeader>

    <div class="stats-row">
      <SgSurface material="solid" class="stat-card">
        <SgStat label="Active projects" :value="activeCount" hint="Across all domains" />
      </SgSurface>
      <SgSurface material="solid" class="stat-card">
        <SgStat label="Awaiting review" :value="reviewCount" hint="Needs an owner decision" />
      </SgSurface>
      <SgSurface material="solid" class="stat-card">
        <SgStat
          label="Total records"
          :value="totalRecords.toLocaleString('en-US')"
          hint="Indexed documents"
        />
      </SgSurface>
    </div>

    <SgSurface material="solid" as="section" class="card">
      <SgSectionHeader
        :level="2"
        title="All projects"
        :description="`${filtered.length} of ${projects.length} projects shown`"
      >
        <template #actions>
          <Button
            v-if="hasFilters"
            label="Clear filters"
            severity="secondary"
            text
            size="small"
            @click="clearFilters"
          />
        </template>
      </SgSectionHeader>

      <div class="filters" role="search" aria-label="Filter projects">
        <IconField class="search-field">
          <InputIcon>
            <Search :size="15" :stroke-width="1.7" aria-hidden="true" />
          </InputIcon>
          <InputText
            v-model="search"
            placeholder="Search name, owner or description"
            aria-label="Search projects"
            fluid
          />
        </IconField>
        <Select
          v-model="domain"
          :options="domains"
          placeholder="All domains"
          show-clear
          aria-label="Filter by domain"
          class="filter-select"
        />
        <Select
          v-model="status"
          :options="statuses"
          placeholder="All statuses"
          show-clear
          aria-label="Filter by status"
          class="filter-select"
        />
      </div>

      <Transition name="bulk">
        <div v-if="selection.length" class="bulk-bar" role="region" aria-label="Bulk actions">
          <span class="bulk-count"
            ><strong>{{ selection.length }}</strong> selected</span
          >
          <div class="bulk-actions">
            <Button
              label="Archive"
              severity="secondary"
              size="small"
              rounded
              @click="archiveSelection"
            >
              <template #icon
                ><Archive :size="14" :stroke-width="1.6" aria-hidden="true"
              /></template>
            </Button>
            <Button label="Delete" severity="warn" size="small" rounded @click="removeSelection" />
            <Button label="Clear" severity="secondary" text size="small" @click="selection = []" />
          </div>
        </div>
      </Transition>

      <SgAlert
        v-if="archivedCount"
        tone="success"
        :title="`${archivedCount} project${archivedCount > 1 ? 's' : ''} archived`"
        dismissible
        live
        @dismiss="archivedCount = 0"
      />

      <div v-if="filtered.length" class="table-wrap">
        <DataTable
          v-model:selection="selection"
          :value="filtered"
          data-key="id"
          selection-mode="multiple"
          :paginator="true"
          :rows="5"
          :rows-per-page-options="[5, 10]"
          striped-rows
          size="small"
          class="projects-table"
        >
          <Column selection-mode="multiple" header-style="width: 3rem" />
          <Column field="name" header="Project" sortable>
            <template #body="{ data }">
              <button type="button" class="project-link" @click="openProject(data)">
                <span class="project-name">{{ data.name }}</span>
                <span class="project-desc">{{ data.description }}</span>
              </button>
            </template>
          </Column>
          <Column field="domain" header="Domain" sortable />
          <Column field="status" header="Status" sortable>
            <template #body="{ data }">
              <SgMark :kind="markKind(data.status)">{{ data.status }}</SgMark>
            </template>
          </Column>
          <Column field="owner" header="Owner" />
          <Column field="updated" header="Updated" />
        </DataTable>
      </div>

      <SgEmptyState
        v-else
        title="No matching projects"
        description="Try a different search term, or clear the active filters to see all projects again."
      >
        <template #icon><SearchX :size="20" :stroke-width="1.6" /></template>
        <template #actions>
          <Button label="Clear filters" severity="secondary" rounded @click="clearFilters" />
        </template>
      </SgEmptyState>
    </SgSurface>

    <Dialog
      v-model:visible="openDialog"
      modal
      :header="opened?.name"
      :style="{ width: 'min(520px, calc(100vw - 32px))' }"
      :draggable="false"
    >
      <div v-if="opened" class="detail-body">
        <p class="detail-desc">{{ opened.description }}</p>
        <SgDescriptionList
          :columns="2"
          :items="[
            { term: 'Domain', description: opened.domain },
            { term: 'Owner', description: opened.owner },
            { term: 'Status', description: opened.status },
            { term: 'Last updated', description: opened.updated },
            {
              term: 'Indexed records',
              description: opened.records.toLocaleString('en-US'),
              mono: true,
            },
            {
              term: 'Project ID',
              description: `PRJ-${String(opened.id).padStart(4, '0')}`,
              mono: true,
            },
          ]"
        />
      </div>
      <template #footer>
        <div class="dialog-actions">
          <Button label="Close" severity="secondary" text @click="openDialog = false" />
          <Button label="Open project" rounded @click="openDialog = false" />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.pattern-page {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  max-width: 1180px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
  gap: var(--s3);
}

.stat-card {
  padding: var(--s4);
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  padding: var(--s5);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2);
}

.search-field {
  flex: 1 1 240px;
  min-width: 0;
}

.filter-select {
  flex: 0 1 180px;
  min-width: 140px;
}

.bulk-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2) var(--s4);
  padding: var(--s2) var(--s3);
  border: 1px solid var(--rule);
  border-radius: var(--r-m);
  background: var(--sg-well);
}

.bulk-count {
  font-size: var(--t-s);
  color: var(--ink-2);
}

.bulk-count strong {
  color: var(--ink);
}

.bulk-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2);
}

.bulk-enter-active,
.bulk-leave-active {
  transition:
    opacity var(--m-base) var(--ease),
    transform var(--m-base) var(--ease);
}

.bulk-enter-from,
.bulk-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--rule-soft);
  border-radius: var(--r-m);
}

.projects-table {
  min-width: 680px;
}

.project-link {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  text-align: left;
}

.project-name {
  color: var(--ink);
  font-weight: var(--w-label);
}

.project-desc {
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.detail-body {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
}

.detail-desc {
  color: var(--ink-2);
  line-height: var(--lh-read);
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--s2);
}

@media (width <= 640px) {
  .card {
    padding: var(--s4);
  }

  .filter-select {
    flex: 1 1 140px;
  }
}
</style>
