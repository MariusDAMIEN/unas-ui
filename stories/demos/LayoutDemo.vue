<script setup lang="ts">
import { ref } from 'vue'
import { Bell, Bot, ChartLine, House, Layers, Settings } from 'lucide-vue-next'
import { SgAnimatedNumber, SgBentoGrid, SgBentoItem, SgCard, SgDock } from '@unas-ui/core'
import { SgLineChart, SgProgressRing } from '@unas-ui/core/charts'
import { SgSpotlight } from '@unas-ui/core/effects'

const active = ref('home')
const items = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'metrics', label: 'Metrics', icon: ChartLine },
  { id: 'agents', label: 'Agents', icon: Bot, badge: 2 },
  { id: 'layers', label: 'Materials', icon: Layers },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings, disabled: true },
]
</script>

<template>
  <SgSpotlight tone="sage" class="layout">
    <SgBentoGrid :columns="4">
      <SgBentoItem :col-span="2" :row-span="2">
        <SgCard title="Traffic" eyebrow="Last 7 days" material="soft">
          <SgLineChart
            label="Requests per day"
            :labels="['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']"
            :series="[{ name: 'Requests', values: [820, 932, 901, 1290, 1330, 1120, 1210] }]"
            area
            :height="220"
          />
        </SgCard>
      </SgBentoItem>
      <SgBentoItem>
        <SgCard eyebrow="Revenue" material="crystal" title="This month">
          <p class="big">
            <SgAnimatedNumber
              :value="48230"
              :from="0"
              :format="{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }"
            />
          </p>
        </SgCard>
      </SgBentoItem>
      <SgBentoItem>
        <SgCard eyebrow="Capacity" title="Cluster" material="soft">
          <SgProgressRing label="Cluster capacity" :value="68" :size="64" />
        </SgCard>
      </SgBentoItem>
      <SgBentoItem :col-span="2">
        <SgCard
          title="Release 0.3"
          description="Glass materials, motion profiles, effects, charts and AI components."
          href="#release"
          material="frosted"
        />
      </SgBentoItem>
    </SgBentoGrid>
    <div class="dock-row">
      <SgDock
        :items="items"
        :active="active"
        label="Primary"
        @select="(item) => (active = item.id)"
      />
    </div>
  </SgSpotlight>
</template>

<style scoped>
.layout {
  display: grid;
  gap: 28px;
  padding: 28px;
  border-radius: var(--r-xl);
  background: var(--ground);
}

.big {
  margin: 0;
  color: var(--ink);
  font-size: var(--t-2xl);
  font-weight: var(--w-semibold);
}

.dock-row {
  display: flex;
  justify-content: center;
  padding-top: 24px;
}
</style>
