<script setup lang="ts">
// Live material reference: every value below is READ from the computed styles of the rendered samples, so the
// documentation cannot drift from the token sheet.
import { nextTick, onMounted, ref, watch } from 'vue'
import { GLASS_DEPTHS, GLASS_MATERIALS, SgSurface, useSoftGlass } from '@unas-ui/core'
import GlassStage from './GlassStage.vue'

const { reduceTransparency, dark, highContrast } = useSoftGlass()
const samples = ref<InstanceType<typeof SgSurface>[]>([])
const live = ref<Record<string, { blur: string; tint: string; saturate: string }>>({})

function read() {
  const next: typeof live.value = {}
  samples.value.forEach((sample, index) => {
    const el = sample?.$el as HTMLElement | undefined
    const material = GLASS_MATERIALS[index]
    if (!el || !material) return
    const style = getComputedStyle(el)
    next[material.name] = {
      blur: style.getPropertyValue('--_blur').trim() || '0px',
      saturate: style.getPropertyValue('--_saturate').trim(),
      tint: style.getPropertyValue('--_tint').trim(),
    }
  })
  live.value = next
}

onMounted(() => nextTick(read))
watch([dark, reduceTransparency, highContrast], () => nextTick(read))
</script>

<template>
  <div class="materials-page">
    <p class="sg-meta intro">
      Values are read live from the rendered surfaces{{
        reduceTransparency ? ' — reduced transparency is active, so every material is opaque' : ''
      }}.
    </p>

    <GlassStage min-height="320px" padding="28px">
      <div class="grid">
        <SgSurface
          v-for="m in GLASS_MATERIALS"
          :key="m.name"
          ref="samples"
          :material="m.name"
          reactive
          class="sample"
        >
          <p class="sg-eyebrow">{{ m.name }} · depth {{ m.depth }}</p>
          <p class="sg-heading">{{ m.label }}</p>
          <p class="sg-meta">{{ m.use }}</p>
          <p v-if="live[m.name]" class="spec sg-mono">
            blur {{ live[m.name]!.blur }} · saturate {{ live[m.name]!.saturate }}
          </p>
        </SgSurface>
      </div>
    </GlassStage>

    <section class="depths sg-mat sg-mat--solid sg-depth-1">
      <p class="sg-heading depths-title">Optical depth</p>
      <ol>
        <li v-for="d in GLASS_DEPTHS" :key="d.depth">
          <span :class="['chip', 'sg-mat', 'sg-mat--soft', `sg-depth-${d.depth}`]">{{
            d.depth
          }}</span>
          {{ d.role }}
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.materials-page {
  display: grid;
  gap: 24px;
}

.intro {
  margin: 0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 16px;
  width: 100%;
}

.sample {
  display: grid;
  gap: 6px;
  align-content: start;
  padding: 18px 20px;
}

.sample p {
  margin: 0;
}

.spec {
  margin-top: 6px !important;
  color: var(--ink-3);
  font-size: var(--t-2xs);
}

.depths {
  padding: 20px 24px;
  border-radius: var(--r-l);
}

.depths-title {
  margin: 0 0 12px;
}

.depths ol {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.depths li {
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--ink-2);
  font-size: var(--t-s);
}

.chip {
  display: grid;
  width: 36px;
  height: 28px;
  flex: none;
  place-items: center;
  border-radius: var(--r-s);
  color: var(--ink);
  font-weight: var(--w-semibold);
}
</style>
