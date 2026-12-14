<script setup lang="ts">
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
import Textarea from 'primevue/textarea'
import ToggleSwitch from 'primevue/toggleswitch'
import {
  SgAlert,
  SgField,
  SgMark,
  SgPageHeader,
  SgSectionHeader,
  SgSurface,
  useSoftGlass,
} from '@unas-ui/core'

const { choices, dark, reduceMotion, reduceTransparency } = useSoftGlass()

const themeOptions = ['Light', 'Dark', 'System']
const theme = computed({
  get: () => ({ light: 'Light', dark: 'Dark', system: 'System' })[choices.theme],
  set: (value: string) => {
    choices.theme = value.toLowerCase() as typeof choices.theme
  },
})

const transparencyOptions = ['System', 'Reduced', 'Full']
const transparency = computed({
  get: () => ({ system: 'System', reduce: 'Reduced', full: 'Full' })[choices.transparency],
  set: (value: string) => {
    choices.transparency = ({ System: 'system', Reduced: 'reduce', Full: 'full' } as const)[
      value as 'System' | 'Reduced' | 'Full'
    ]
  },
})

const motionOptions = ['System', 'Reduced', 'Full']
const motion = computed({
  get: () => ({ system: 'System', reduce: 'Reduced', full: 'Full' })[choices.motion],
  set: (value: string) => {
    choices.motion = ({ System: 'system', Reduced: 'reduce', Full: 'full' } as const)[
      value as 'System' | 'Reduced' | 'Full'
    ]
  },
})

const densityOptions = ['Compact', 'Standard', 'Comfortable']
const density = computed({
  get: () =>
    ({ compact: 'Compact', standard: 'Standard', comfortable: 'Comfortable' })[choices.density],
  set: (value: string) => {
    choices.density = value.toLowerCase() as typeof choices.density
  },
})

const form = ref({
  name: 'Studio workspace',
  description: 'Central place for design, engineering and operations projects.',
  timezone: 'Europe/Paris (UTC+1)',
  email: true,
  digest: true,
  product: false,
  security: true,
})

const timezones = [
  'Europe/Paris (UTC+1)',
  'Europe/London (UTC+0)',
  'America/New York (UTC-5)',
  'Asia/Tokyo (UTC+9)',
]

const saved = ref(false)
const confirmDelete = ref(false)
const deleted = ref(false)

function save() {
  saved.value = true
}

function deleteWorkspace() {
  confirmDelete.value = false
  deleted.value = true
}

const effective = computed(() => {
  const parts = [
    dark.value ? 'Dark theme' : 'Light theme',
    reduceTransparency.value ? 'reduced transparency' : 'full transparency',
    reduceMotion.value ? 'reduced motion' : 'full motion',
    `${choices.density} density`,
  ]
  return parts.join(' · ')
})
</script>

<template>
  <div class="pattern-page">
    <SgPageHeader
      eyebrow="Patterns · settings"
      title="Settings"
      description="Workspace profile, appearance, accessibility preferences and notifications. Appearance choices apply live to the whole Storybook preview."
    >
      <template #actions>
        <Button label="Save changes" rounded @click="save" />
      </template>
      <template #meta>
        <SgMark v-if="saved" kind="done">Preferences saved</SgMark>
      </template>
    </SgPageHeader>

    <div class="settings-grid">
      <div class="settings-main">
        <SgSurface material="solid" as="section" class="card">
          <SgSectionHeader
            :level="2"
            title="Workspace profile"
            description="Shown in navigation, invitations and shared documents."
          />
          <form class="form-grid" @submit.prevent="save">
            <SgField
              v-slot="{ id, describedby }"
              label="Workspace name"
              hint="Use a short, recognisable name."
              required
            >
              <InputText :id="id" v-model="form.name" :aria-describedby="describedby" fluid />
            </SgField>
            <SgField v-slot="{ id }" label="Timezone">
              <Select :id="id" v-model="form.timezone" :options="timezones" fluid />
            </SgField>
            <SgField
              v-slot="{ id, describedby }"
              label="Description"
              hint="Visible to members on the workspace overview."
              class="span-2"
            >
              <Textarea
                :id="id"
                v-model="form.description"
                :aria-describedby="describedby"
                :rows="3"
                fluid
              />
            </SgField>
          </form>
        </SgSurface>

        <SgSurface material="solid" as="section" class="card">
          <SgSectionHeader
            :level="2"
            title="Appearance & accessibility"
            description="These preferences use the Unas UI runtime and persist with the host storage."
          >
            <template #meta>
              <span class="sg-meta">{{ effective }}</span>
            </template>
          </SgSectionHeader>

          <div class="pref-grid">
            <div class="pref">
              <div class="pref-copy">
                <span class="pref-label">Theme</span>
                <span class="sg-meta">Light, dark or follow the operating system.</span>
              </div>
              <SelectButton
                v-model="theme"
                :options="themeOptions"
                :allow-empty="false"
                aria-label="Theme"
              />
            </div>
            <div class="pref">
              <div class="pref-copy">
                <span class="pref-label">Transparency</span>
                <span class="sg-meta">Reduced removes blur and makes surfaces opaque.</span>
              </div>
              <SelectButton
                v-model="transparency"
                :options="transparencyOptions"
                :allow-empty="false"
                aria-label="Transparency"
              />
            </div>
            <div class="pref">
              <div class="pref-copy">
                <span class="pref-label">Motion</span>
                <span class="sg-meta">Reduced disables transitions and animations.</span>
              </div>
              <SelectButton
                v-model="motion"
                :options="motionOptions"
                :allow-empty="false"
                aria-label="Motion"
              />
            </div>
            <div class="pref">
              <div class="pref-copy">
                <span class="pref-label">Density</span>
                <span class="sg-meta">Scales controls, rows and navigation items.</span>
              </div>
              <SelectButton
                v-model="density"
                :options="densityOptions"
                :allow-empty="false"
                aria-label="Density"
              />
            </div>
          </div>
        </SgSurface>

        <SgSurface material="solid" as="section" class="card">
          <SgSectionHeader
            :level="2"
            title="Notifications"
            description="Choose the updates sent to the workspace owner."
          />
          <div class="toggles">
            <label class="toggle-row" for="set-email">
              <span>
                <span class="pref-label">Email notifications</span>
                <span class="sg-meta block">Comments, mentions and approvals.</span>
              </span>
              <Checkbox v-model="form.email" binary input-id="set-email" />
            </label>
            <label class="toggle-row" for="set-digest">
              <span>
                <span class="pref-label">Weekly digest</span>
                <span class="sg-meta block">A Monday summary of activity and pending work.</span>
              </span>
              <ToggleSwitch v-model="form.digest" input-id="set-digest" />
            </label>
            <label class="toggle-row" for="set-product">
              <span>
                <span class="pref-label">Product updates</span>
                <span class="sg-meta block">New features and release notes.</span>
              </span>
              <ToggleSwitch v-model="form.product" input-id="set-product" />
            </label>
            <label class="toggle-row" for="set-security">
              <span>
                <span class="pref-label">Security alerts</span>
                <span class="sg-meta block">Sign-ins from new devices and permission changes.</span>
              </span>
              <ToggleSwitch v-model="form.security" input-id="set-security" />
            </label>
          </div>
        </SgSurface>

        <SgSurface material="solid" as="section" class="card danger-card">
          <SgSectionHeader
            :level="2"
            title="Danger zone"
            description="Deleting a workspace removes its projects, documents and memberships."
          />
          <SgAlert tone="danger" title="This action cannot be undone" :dismissible="false">
            Export important documents before deleting the workspace.
            <template #actions>
              <Button
                label="Delete workspace…"
                severity="warn"
                size="small"
                rounded
                @click="confirmDelete = true"
              />
            </template>
          </SgAlert>
          <SgMark v-if="deleted" kind="off">Workspace deletion simulated</SgMark>
        </SgSurface>
      </div>

      <aside class="settings-side">
        <SgSurface material="glass" class="side-card">
          <SgSectionHeader :level="3" title="Current preferences" />
          <dl class="summary">
            <div>
              <dt class="sg-meta">Theme</dt>
              <dd>{{ dark ? 'Dark' : 'Light' }}</dd>
            </div>
            <div>
              <dt class="sg-meta">Transparency</dt>
              <dd>{{ reduceTransparency ? 'Reduced' : 'Full' }}</dd>
            </div>
            <div>
              <dt class="sg-meta">Motion</dt>
              <dd>{{ reduceMotion ? 'Reduced' : 'Full' }}</dd>
            </div>
            <div>
              <dt class="sg-meta">Density</dt>
              <dd>{{ choices.density }}</dd>
            </div>
          </dl>
          <p class="sg-meta">
            Use the Storybook toolbar to switch theme and density globally, or change them here to
            test the runtime.
          </p>
        </SgSurface>
      </aside>
    </div>

    <Dialog
      v-model:visible="confirmDelete"
      modal
      header="Delete workspace?"
      :style="{ width: 'min(440px, calc(100vw - 32px))' }"
      :draggable="false"
    >
      <p class="dialog-text">
        <strong>{{ form.name }}</strong> and all of its projects will be permanently removed. This
        cannot be undone.
      </p>
      <template #footer>
        <div class="dialog-actions">
          <Button label="Cancel" severity="secondary" text @click="confirmDelete = false" />
          <Button label="Delete workspace" severity="warn" rounded @click="deleteWorkspace" />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.pattern-page {
  display: flex;
  flex-direction: column;
  gap: var(--s5);
  max-width: 1180px;
}

.settings-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: var(--s5);
  align-items: start;
}

.settings-main {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  min-width: 0;
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  padding: var(--s5);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
  gap: var(--s4) var(--s5);
}

.span-2 {
  grid-column: 1 / -1;
}

.pref-grid {
  display: grid;
  gap: var(--s3);
}

.pref {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2) var(--s4);
  padding-bottom: var(--s3);
  border-bottom: 1px solid var(--rule-soft);
}

.pref:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.pref-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.pref-label {
  font-size: var(--t-m);
  font-weight: var(--w-label);
  color: var(--ink);
}

.block {
  display: block;
}

.toggles {
  display: flex;
  flex-direction: column;
  gap: var(--s1);
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s4);
  padding: var(--s2) 0;
  border-bottom: 1px solid var(--rule-soft);
  cursor: pointer;
}

.toggle-row:last-child {
  border-bottom: 0;
}

.danger-card {
  gap: var(--s4);
}

.settings-side {
  position: sticky;
  top: var(--s4);
}

.side-card {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
  padding: var(--s4);
}

.summary {
  display: grid;
  gap: var(--s2);
  margin: 0;
}

.summary div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--s3);
}

.summary dd {
  margin: 0;
  font-size: var(--t-s);
  font-weight: var(--w-label);
  text-transform: capitalize;
}

.dialog-text {
  color: var(--ink-2);
  line-height: var(--lh-read);
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--s2);
}

@media (width <= 900px) {
  .settings-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .settings-side {
    position: static;
    order: -1;
  }

  .card {
    padding: var(--s4);
  }
}
</style>
