<script setup lang="ts">
import { SgSurface } from '@unas-ui/core'

const FAMILIES = [
  { token: '--f-text', label: 'Geist Variable', sample: 'Timeless design, built for reading.' },
  { token: '--f-mono', label: 'Geist Mono Variable', sample: 'const theme = "soft-glass"' },
  { token: '--f-serif', label: 'Instrument Serif', sample: 'Instrument Serif display' },
]
const SCALE = [
  ['--t-xs', '12 px', 'Metadata and captions'],
  ['--t-s', '13 px', 'Labels, hints and chips'],
  ['--t-m', '15 px', 'Body and controls'],
  ['--t-l', '17 px', 'Headings and lead text'],
  ['--t-xl', '22 px', 'Section values'],
  ['--t-2xl', '32 px', 'Large figures'],
  ['--t-3xl', '56 px', 'Display heading'],
]
</script>

<template>
  <div class="foundation-demo">
    <header class="foundation-head">
      <p class="sg-eyebrow">Foundations · typography</p>
      <h1 class="sg-title">Typography</h1>
      <p class="sg-lead">
        Three self-hosted families: Geist for interface text, Geist Mono for code and figures, and
        Instrument Serif for display headings.
      </p>
    </header>

    <SgSurface material="solid" as="section" class="foundation-card">
      <h2 class="sg-heading">Families</h2>
      <div class="family-list">
        <div v-for="font in FAMILIES" :key="font.token" class="family">
          <div class="family-meta">
            <strong>{{ font.label }}</strong>
            <code class="sg-mono sg-meta">{{ font.token }}</code>
          </div>
          <p class="family-sample" :style="{ fontFamily: `var(${font.token})` }">
            {{ font.sample }}
          </p>
        </div>
      </div>
    </SgSurface>

    <SgSurface material="solid" as="section" class="foundation-card">
      <h2 class="sg-heading">Type scale</h2>
      <table class="scale-table">
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Size</th>
            <th scope="col">Use</th>
            <th scope="col">Sample</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="[token, size, use] in SCALE" :key="token">
            <td>
              <code class="sg-mono">{{ token }}</code>
            </td>
            <td>{{ size }}</td>
            <td>{{ use }}</td>
            <td>
              <span :style="{ fontSize: `var(${token})` }">Aa</span>
            </td>
          </tr>
        </tbody>
      </table>
    </SgSurface>

    <SgSurface material="solid" as="section" class="foundation-card stack">
      <h2 class="sg-heading">Utility classes</h2>
      <p class="sg-display">Display heading</p>
      <p class="sg-title">Title heading</p>
      <p class="sg-heading">Heading</p>
      <p class="sg-eyebrow">Eyebrow label</p>
      <p class="sg-lead">Lead paragraph introducing a section with a calm, readable measure.</p>
      <p class="sg-meta">Metadata and supporting details.</p>
      <p class="sg-mono">mono · 0.1.0</p>
      <p class="sg-serif">Serif accent</p>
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

.stack {
  gap: 10px;
}

.family-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-top: 16px;
}

.family-meta {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 4px;
}

.family-sample {
  margin: 0;
  font-size: 24px;
  color: var(--ink);
}

.scale-table {
  width: 100%;
  margin-top: 14px;
  border-collapse: collapse;
}

.scale-table th,
.scale-table td {
  padding: 9px 12px 9px 0;
  border-bottom: 1px solid var(--rule-soft);
  text-align: left;
  font-size: var(--t-s);
  color: var(--ink-2);
}

.scale-table th {
  color: var(--ink-3);
  font-weight: 550;
}
</style>
