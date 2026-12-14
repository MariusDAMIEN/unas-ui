<script setup lang="ts">
import { ref } from 'vue'
import ToggleSwitch from 'primevue/toggleswitch'
import { SgSurface, useSoftGlass } from '@unas-ui/core'

const { choices, dark, reduceMotion, reduceTransparency, labels } = useSoftGlass()
const focused = ref(false)
</script>

<template>
  <div class="foundation-demo">
    <header class="foundation-head">
      <p class="sg-eyebrow">Foundations · accessibility</p>
      <h1 class="sg-title">Accessibility</h1>
      <p class="sg-lead">
        Unas UI ships accessible defaults: visible focus rings, shape-coded statuses, labelled
        controls, reduced motion and reduced transparency support, and translatable component
        labels.
      </p>
    </header>

    <SgSurface material="solid" as="section" class="foundation-card stack">
      <h2 class="sg-heading">Live preferences</h2>
      <div class="pref-row">
        <ToggleSwitch
          input-id="pref-motion"
          :model-value="choices.motion === 'reduce'"
          @update:model-value="(value) => (choices.motion = value ? 'reduce' : 'system')"
        />
        <label for="pref-motion">Force reduced motion</label>
        <span class="sg-meta">Resolved: {{ reduceMotion ? 'reduced' : 'full' }}</span>
      </div>
      <div class="pref-row">
        <ToggleSwitch
          input-id="pref-transparency"
          :model-value="choices.transparency === 'reduce'"
          @update:model-value="(value) => (choices.transparency = value ? 'reduce' : 'system')"
        />
        <label for="pref-transparency">Force reduced transparency</label>
        <span class="sg-meta">
          Resolved: {{ reduceTransparency ? 'opaque surfaces' : 'translucent' }}
        </span>
      </div>
      <p class="sg-meta">
        Current theme: {{ dark ? 'dark' : 'light' }}. Use the Storybook toolbar to switch theme.
      </p>
    </SgSurface>

    <SgSurface material="solid" as="section" class="foundation-card stack">
      <h2 class="sg-heading">Focus visible</h2>
      <div class="focus-row">
        <button type="button" class="focus-sample" @focus="focused = true" @blur="focused = false">
          Focus me with Tab
        </button>
        <span class="sg-meta">{{ focused ? 'Focus visible ring active' : 'Not focused' }}</span>
      </div>
      <p class="sg-meta">
        Keyboard focus uses a 2 px ring with a 2 px offset. Never remove it without providing an
        equally visible replacement.
      </p>
    </SgSurface>

    <SgSurface material="solid" as="section" class="foundation-card stack">
      <h2 class="sg-heading">Localizable labels</h2>
      <p class="sg-meta">
        Component strings have English defaults and can be overridden through
        <code class="sg-mono">createSoftGlass({ labels })</code>.
      </p>
      <ul class="label-list">
        <li>
          Skip link: <code class="sg-mono">{{ labels.skipToContent }}</code>
        </li>
        <li>
          Main navigation: <code class="sg-mono">{{ labels.mainNavigation }}</code>
        </li>
        <li>
          Open navigation: <code class="sg-mono">{{ labels.openNavigation }}</code>
        </li>
        <li>
          Verified fact: <code class="sg-mono">{{ labels.factVerified }}</code>
        </li>
        <li>
          Required field: <code class="sg-mono">{{ labels.required }}</code>
        </li>
      </ul>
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
  gap: 12px;
}

.pref-row,
.focus-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
}

.focus-sample {
  padding: 8px 14px;
  border: 1px solid var(--rule);
  border-radius: 12px;
  background: var(--sg-glass-strong);
  color: var(--ink);
}

.label-list {
  display: grid;
  gap: 6px;
  margin: 0;
  padding-left: 18px;
  color: var(--ink-2);
  font-size: var(--t-s);
}
</style>
