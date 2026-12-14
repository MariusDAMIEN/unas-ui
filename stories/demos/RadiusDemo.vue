<script setup lang="ts">
import { SgSurface } from '@unas-ui/core'

const RADII = [
  ['--r-s', '10 px', 'Chips and small controls'],
  ['--r-m', '14 px', 'Wells and inputs'],
  ['--r-l', '20 px', 'Cards and panels'],
  ['--r-xl', '26 px', 'Navigation rail and dialogs'],
]
const BORDERS = [
  ['--rule', 'Standard divider hairline'],
  ['--rule-soft', 'Subtle separator'],
  ['--sg-rim', 'Rim highlight on glass'],
  ['--sg-control-border', 'Stateful control border (3:1 minimum)'],
]
</script>

<template>
  <div class="foundation-demo">
    <header class="foundation-head">
      <p class="sg-eyebrow">Foundations · borders and radius</p>
      <h1 class="sg-title">Borders &amp; Radius</h1>
      <p class="sg-lead">
        Generous radii keep surfaces calm and tactile. Borders are hairlines unless a stateful
        control requires 3:1 non-text contrast.
      </p>
    </header>

    <SgSurface material="solid" as="section" class="foundation-card">
      <h2 class="sg-heading">Radii</h2>
      <div class="radii-grid">
        <div
          v-for="[token, value, use] in RADII"
          :key="token"
          class="radius-card"
          :style="{ borderRadius: `var(${token})` }"
        >
          <code class="sg-mono">{{ token }}</code>
          <span class="sg-meta">{{ value }} · {{ use }}</span>
        </div>
      </div>
    </SgSurface>

    <SgSurface material="solid" as="section" class="foundation-card">
      <h2 class="sg-heading">Borders</h2>
      <div class="borders-list">
        <div v-for="[token, use] in BORDERS" :key="token" class="border-row">
          <span
            class="border-sample"
            :style="{
              borderColor: token === '--sg-rim' ? undefined : `var(${token})`,
              borderWidth: token === '--sg-control-border' ? '2px' : '1px',
            }"
          />
          <div>
            <code class="sg-mono">{{ token }}</code>
            <p class="sg-meta">{{ use }}</p>
          </div>
        </div>
      </div>
    </SgSurface>
  </div>
</template>

<style scoped>
.foundation-demo {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 1080px;
}

.foundation-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.foundation-card {
  padding: 20px 22px;
}

.radii-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.radius-card {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 4px;
  height: 120px;
  padding: 14px;
  border: 1.5px solid var(--ink-3);
  background: var(--sg-well);
}

.borders-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 16px;
}

.border-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.border-sample {
  flex: none;
  width: 64px;
  height: 32px;
  border-style: solid;
  border-color: var(--rule);
  border-radius: var(--r-m);
}
</style>
