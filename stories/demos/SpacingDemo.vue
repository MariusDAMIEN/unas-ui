<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { SgSurface } from '@unas-ui/core'

const TOKENS: [string, string, string][] = [
  ['--s1', '4 px', 'Hairline gaps'],
  ['--s2', '8 px', 'Tight control gaps'],
  ['--s3', '12 px', 'Icon and label gaps'],
  ['--s4', '16 px', 'Default padding'],
  ['--s5', '24 px', 'Card spacing'],
  ['--s6', '32 px', 'Section padding'],
  ['--s7', '44 px', 'Large rhythm'],
  ['--s8', '64 px', 'Page sections'],
  ['--row', '44 px', 'Table and list rows'],
  ['--row-dense', '36 px', 'Dense rows'],
  ['--plan-w', '264 px', 'Navigation rail width'],
]
const values = ref<Record<string, string>>({})

onMounted(() => {
  const style = getComputedStyle(document.documentElement)
  values.value = Object.fromEntries(
    TOKENS.map(([token]) => [token, style.getPropertyValue(token).trim()]),
  )
})
</script>

<template>
  <div class="foundation-demo">
    <header class="foundation-head">
      <p class="sg-eyebrow">Foundations · spacing</p>
      <h1 class="sg-title">Spacing</h1>
      <p class="sg-lead">
        A compact 4 px-based scale for rhythm, padding and layout landmarks. Spacing is expressed
        through CSS custom properties so applications can tune it consistently.
      </p>
    </header>

    <SgSurface material="solid" as="section" class="foundation-card">
      <table class="spacing-table">
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Value</th>
            <th scope="col">Use</th>
            <th scope="col">Visual</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="[token, fallback, use] in TOKENS" :key="token">
            <td>
              <code class="sg-mono">{{ token }}</code>
            </td>
            <td>{{ values[token] || fallback }}</td>
            <td>{{ use }}</td>
            <td>
              <span
                class="bar"
                :style="{ width: `min(var(${token}), 100%)`, height: '10px' }"
                aria-hidden="true"
              />
            </td>
          </tr>
        </tbody>
      </table>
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
  overflow-x: auto;
}

.spacing-table {
  width: 100%;
  min-width: 620px;
  border-collapse: collapse;
}

.spacing-table th,
.spacing-table td {
  padding: 9px 12px 9px 0;
  border-bottom: 1px solid var(--rule-soft);
  text-align: left;
  font-size: var(--t-s);
  color: var(--ink-2);
}

.spacing-table th {
  color: var(--ink-3);
  font-weight: 550;
}

.bar {
  display: block;
  border-radius: 999px;
  background: var(--sage);
}
</style>
