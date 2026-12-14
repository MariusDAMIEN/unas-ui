<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import ProgressBar from 'primevue/progressbar'
import SelectButton from 'primevue/selectbutton'
import Skeleton from 'primevue/skeleton'
import { FolderOpen, LockKeyhole, RefreshCw, TriangleAlert } from 'lucide-vue-next'
import {
  SgAlert,
  SgDescriptionList,
  SgEmptyState,
  SgMark,
  SgPageHeader,
  SgSectionHeader,
  SgSurface,
} from '@unas-ui/core'

type State = 'Loading' | 'Empty' | 'Error' | 'Forbidden' | 'Confirmation'

const state = ref<State>('Loading')
const states: State[] = ['Loading', 'Empty', 'Error', 'Forbidden', 'Confirmation']
const confirmOpen = ref(false)
const confirmed = ref(false)
const retrying = ref(false)

function retry() {
  retrying.value = true
  setTimeout(() => {
    retrying.value = false
  }, 900)
}

function confirmDelete() {
  confirmOpen.value = false
  confirmed.value = true
}
</script>

<template>
  <div class="pattern-page">
    <SgPageHeader
      eyebrow="Patterns · interface states"
      title="Complex states"
      description="Loading, empty, error, permission and confirmation states designed together with the same spacing, tone and recovery patterns."
    >
      <template #actions>
        <SelectButton
          v-model="state"
          :options="states"
          :allow-empty="false"
          aria-label="Interface state"
        />
      </template>
    </SgPageHeader>

    <Transition name="state" mode="out-in">
      <SgSurface
        v-if="state === 'Loading'"
        key="loading"
        material="solid"
        as="section"
        class="card"
        :aria-busy="true"
      >
        <SgSectionHeader
          :level="2"
          title="Loading workspace"
          description="The project list and summary are being fetched."
        />
        <div class="loading-grid" aria-hidden="true">
          <div v-for="n in 3" :key="n" class="loading-stat">
            <Skeleton width="45%" height="0.75rem" />
            <Skeleton width="65%" height="1.75rem" />
          </div>
        </div>
        <ProgressBar mode="indeterminate" aria-label="Loading workspace" />
        <ul class="skeleton-list" aria-hidden="true">
          <li v-for="n in 4" :key="n" class="skeleton-row">
            <Skeleton shape="circle" width="2.25rem" height="2.25rem" />
            <div class="skeleton-copy">
              <Skeleton width="35%" height="0.875rem" />
              <Skeleton width="60%" height="0.75rem" />
            </div>
            <Skeleton width="5rem" height="1.5rem" />
          </li>
        </ul>
        <span class="sg-visually-hidden" role="status">Loading workspace content…</span>
      </SgSurface>

      <SgSurface
        v-else-if="state === 'Empty'"
        key="empty"
        material="solid"
        as="section"
        class="card"
      >
        <SgEmptyState
          :level="2"
          title="No projects in this workspace"
          description="Projects keep documents, tasks and decisions together. Create the first one to get started."
        >
          <template #icon><FolderOpen :size="20" :stroke-width="1.6" /></template>
          <template #actions>
            <Button label="Create project" rounded />
            <Button label="Import from template" severity="secondary" rounded />
          </template>
        </SgEmptyState>
      </SgSurface>

      <SgSurface
        v-else-if="state === 'Error'"
        key="error"
        material="solid"
        as="section"
        class="card"
      >
        <SgAlert tone="danger" :live="true" title="Could not load workspace" :dismissible="false">
          The request timed out after 10 seconds. Your changes are safe; try again in a moment.
          <template #actions>
            <Button
              :label="retrying ? 'Retrying…' : 'Retry'"
              severity="secondary"
              size="small"
              rounded
              :loading="retrying"
              @click="retry"
            >
              <template #icon
                ><RefreshCw :size="14" :stroke-width="1.7" aria-hidden="true"
              /></template>
            </Button>
          </template>
        </SgAlert>
        <SgDescriptionList
          :columns="3"
          :items="[
            { term: 'Error code', description: 'GW_TIMEOUT', mono: true },
            { term: 'Request ID', description: 'req_8f2b41c9', mono: true },
            { term: 'Occurred', description: '14 Dec 2026, 10:42 UTC' },
          ]"
        />
        <div class="error-alt">
          <TriangleAlert :size="16" :stroke-width="1.6" aria-hidden="true" />
          <span class="sg-meta">
            You can keep working offline; data will sync when the connection returns.
          </span>
        </div>
      </SgSurface>

      <SgSurface
        v-else-if="state === 'Forbidden'"
        key="forbidden"
        material="solid"
        as="section"
        class="card"
      >
        <SgEmptyState
          :level="2"
          title="You don’t have access to this workspace"
          description="Your account is signed in, but the Administrator role is required to view billing and member settings."
        >
          <template #icon><LockKeyhole :size="20" :stroke-width="1.6" /></template>
          <template #actions>
            <Button label="Request access" rounded />
            <Button label="Switch workspace" severity="secondary" rounded />
          </template>
        </SgEmptyState>
        <SgAlert tone="info" title="Need help sooner?">
          Ask a workspace administrator to invite you with the <strong>Administrator</strong> role,
          or contact support with your account email.
        </SgAlert>
      </SgSurface>

      <SgSurface v-else key="confirm" material="solid" as="section" class="card">
        <SgSectionHeader
          :level="2"
          title="Delete project"
          description="Confirmation dialogs restate the object, the consequence and the recovery path."
        />
        <SgDescriptionList
          :columns="2"
          :items="[
            { term: 'Project', description: 'Atlas' },
            { term: 'Documents', description: '1,284 records', mono: true },
            { term: 'Members', description: '8 people' },
            { term: 'Last export', description: '2 days ago' },
          ]"
        />
        <div class="confirm-actions">
          <Button label="Delete project…" severity="warn" rounded @click="confirmOpen = true" />
          <SgMark v-if="confirmed" kind="off">Deletion confirmed in this demo</SgMark>
        </div>
      </SgSurface>
    </Transition>

    <Dialog
      v-model:visible="confirmOpen"
      modal
      header="Delete project?"
      :style="{ width: 'min(460px, calc(100vw - 32px))' }"
      :draggable="false"
    >
      <div class="dialog-body">
        <p class="dialog-text">
          <strong>Atlas</strong> has 1,284 records and 8 members. Deleting it cannot be undone.
        </p>
        <SgAlert tone="warning" title="Export before deleting">
          Download the project archive if you might need these records later.
        </SgAlert>
      </div>
      <template #footer>
        <div class="dialog-actions">
          <Button label="Cancel" severity="secondary" text @click="confirmOpen = false" />
          <Button label="Delete project" severity="warn" rounded @click="confirmDelete" />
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
  max-width: 1060px;
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  padding: var(--s5);
}

.loading-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr));
  gap: var(--s3);
}

.loading-stat {
  display: flex;
  flex-direction: column;
  gap: var(--s2);
  padding: var(--s4);
  border-radius: var(--r-m);
  background: var(--sg-well);
}

.skeleton-list {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.skeleton-row {
  display: flex;
  align-items: center;
  gap: var(--s3);
  padding-bottom: var(--s3);
  border-bottom: 1px solid var(--rule-soft);
}

.skeleton-row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.skeleton-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--s2);
  min-width: 0;
}

.error-alt {
  display: flex;
  align-items: center;
  gap: var(--s2);
  color: var(--ink-3);
}

.confirm-actions,
.dialog-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s3);
}

.dialog-actions {
  justify-content: flex-end;
}

.dialog-body {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
}

.dialog-text {
  color: var(--ink-2);
  line-height: var(--lh-read);
}

.state-enter-active,
.state-leave-active {
  transition:
    opacity var(--m-base) var(--ease),
    transform var(--m-base) var(--ease);
}

.state-enter-from,
.state-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

@media (width <= 640px) {
  .card {
    padding: var(--s4);
  }
}
</style>
