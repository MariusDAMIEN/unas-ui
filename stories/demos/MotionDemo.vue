<script setup lang="ts">
import { ref } from 'vue'
import { SgSurface } from '@unas-ui/core'

const DURATIONS = [
  ['--m-fast', '0.14s', 'Hover and small state changes'],
  ['--m-base', '0.22s', 'Surface fades and bar transitions'],
  ['--m-slow', '0.32s', 'Navigation pill and drawer slides'],
  ['--m-pv', '0.18s', 'PrimeVue control transitions'],
]
const EASINGS = [
  ['--ease', 'cubic-bezier(0.25, 0.8, 0.25, 1)', 'Standard ease-out'],
  ['--spring', 'cubic-bezier(0.3, 1.25, 0.4, 1)', 'Active pill spring'],
]
const moved = ref(false)
function replay() {
  moved.value = false
  requestAnimationFrame(() => requestAnimationFrame(() => (moved.value = true)))
}
</script>

<template>
  <div class="foundation-demo">
    <header class="foundation-head">
      <p class="sg-eyebrow">Foundations · motion</p>
      <h1 class="sg-title">Motion</h1>
      <p class="sg-lead">
        Restrained durations and natural easing. Motion is decorative: the runtime sets all
        durations to zero when reduced motion is preferred or forced.
      </p>
    </header>

    <SgSurface material="solid" as="section" class="foundation-card">
      <table class="token-table">
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Value</th>
            <th scope="col">Use</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="[token, value, use] in DURATIONS" :key="token">
            <td>
              <code class="sg-mono">{{ token }}</code>
            </td>
            <td>{{ value }}</td>
            <td>{{ use }}</td>
          </tr>
          <tr v-for="[token, value, use] in EASINGS" :key="token">
            <td>
              <code class="sg-mono">{{ token }}</code>
            </td>
            <td>
              <code class="sg-mono">{{ value }}</code>
            </td>
            <td>{{ use }}</td>
          </tr>
        </tbody>
      </table>
    </SgSurface>

    <SgSurface material="solid" as="section" class="foundation-card">
      <div class="motion-head">
        <h2 class="sg-heading">Active pill slide</h2>
        <button type="button" class="sg-link" @click="replay">Replay</button>
      </div>
      <div class="track">
        <span class="thumb" :class="{ moved }" />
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

.token-table {
  width: 100%;
  border-collapse: collapse;
}

.token-table th,
.token-table td {
  padding: 9px 12px 9px 0;
  border-bottom: 1px solid var(--rule-soft);
  text-align: left;
  font-size: var(--t-s);
  color: var(--ink-2);
}

.token-table th {
  color: var(--ink-3);
  font-weight: 550;
}

.motion-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.track {
  position: relative;
  height: 44px;
  margin-top: 16px;
  padding: 4px;
  border-radius: 14px;
  background: var(--sg-well);
}

.thumb {
  display: block;
  width: 96px;
  height: 100%;
  border-radius: 11px;
  background: var(--sg-active);
  box-shadow: var(--sg-press);
  transform: translateX(0);
  transition: transform var(--m-slow) var(--spring);
}

.thumb.moved {
  transform: translateX(calc(100% + 8px));
}
</style>
