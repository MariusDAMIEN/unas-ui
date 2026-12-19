<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import {
  SgAppFrame,
  SgBrand,
  SgFact,
  SgField,
  SgIconChip,
  SgKbd,
  SgMark,
  SgNavRail,
  SgSpaceButton,
  SgCard,
  SgReveal,
  SgSurface,
  useSoftGlass,
  type NavGroup,
} from '@unas-ui/core'
import { SgLineChart } from '@unas-ui/core/charts'
import { SgPromptInput } from '@unas-ui/core/ai'
import { SgAurora } from '@unas-ui/core/effects'
import { Sparkles } from 'lucide-vue-next'

const { choices, dark } = useSoftGlass()
const active = ref('overview')
const name = ref('')
const navOpen = ref(false)
const prompt = ref('')

const groups: NavGroup[] = [
  { id: 'main', items: [{ id: 'overview', label: 'Overview', href: '#overview' }] },
  {
    id: 'components',
    label: 'Components',
    items: [
      { id: 'fields', label: 'Fields', href: '#fields' },
      { id: 'facts', label: 'Facts', href: '#facts', count: 2 },
    ],
  },
]
</script>

<template>
  <SgAppFrame v-model:nav-open="navOpen">
    <template #nav="{ close }">
      <SgNavRail
        v-model="active"
        :groups="groups"
        brand-label="UNAS"
        @select="close"
        @close="close"
      >
        <template #before>
          <SgSpaceButton name="Demo workspace" initials="DW" detail="Owner" />
        </template>
        <template #footer>
          <Button
            :label="dark ? 'Light theme' : 'Dark theme'"
            severity="secondary"
            size="small"
            @click="choices.theme = dark ? 'light' : 'dark'"
          />
        </template>
      </SgNavRail>
    </template>

    <template #bar>
      <SgBrand label="UNAS UI" />
      <span class="sg-meta">Open source. Timeless design.</span>
    </template>

    <section id="overview" class="example">
      <h1 class="sg-title">Unas UI</h1>
      <p class="sg-lead">A minimal consumer built with the published package.</p>
      <SgSurface material="solid" class="panel">
        <div class="row">
          <SgIconChip :size="32" tone="ink"><Sparkles :size="16" :stroke-width="1.6" /></SgIconChip>
          <SgMark kind="done">Verified</SgMark>
          <SgMark kind="attn">Needs review</SgMark>
          <SgKbd keys="mod+K" />
        </div>
      </SgSurface>

      <SgSurface id="fields" material="solid" class="panel">
        <SgField v-slot="{ id, describedby }" label="Workspace name" hint="Shown in the sidebar.">
          <input :id="id" v-model="name" class="demo-input" :aria-describedby="describedby" />
        </SgField>
      </SgSurface>

      <SgSurface id="facts" material="solid" class="panel">
        <div class="row">
          <SgFact value="21.4" unit="°C" status="verified" source="Probe" />
          <SgFact value="5900" unit="L" status="toverify" source="Manual entry" />
          <SgFact value="45" unit="k€" status="hypothesis" source="Estimate" />
        </div>
      </SgSurface>

      <SgReveal id="glass" class="glass-demo">
        <SgAurora />
        <SgCard material="frosted" title="Glass, motion, charts and AI" eyebrow="v0.3 entries">
          <SgLineChart
            label="Requests per day"
            :labels="['Mon', 'Tue', 'Wed']"
            :series="[{ name: 'Requests', values: [12, 18, 15] }]"
            area
            :height="160"
          />
          <SgPromptInput v-model="prompt" />
        </SgCard>
      </SgReveal>
    </section>
  </SgAppFrame>
</template>

<style>
:root {
  /* Design token override example: switch the accent from sage to blue. */
  --now: #3f678c;
  --now-line: #5e86ab;
  --now-wash: #5e86ab29;
}

.example {
  display: grid;
  gap: 20px;
  padding: 12px 0;
}

.panel {
  padding: 20px;
}

.glass-demo {
  position: relative;
  padding: 24px;
  overflow: hidden;
  border-radius: 20px;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
}

.demo-input {
  padding: 0.55rem 0.875rem;
  border: 1px solid var(--rule);
  border-radius: 12px;
  background: var(--sg-well);
  color: var(--ink);
}
</style>
