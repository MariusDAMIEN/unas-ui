<script setup lang="ts">
import { SgCard, SgSurface } from '@unas-ui/core'
import {
  SgAurora,
  SgGlowBorder,
  SgParticleField,
  SgShimmerText,
  SgSpotlight,
  vMagnetic,
  vTilt,
} from '@unas-ui/core/effects'

withDefaults(defineProps<{ only?: string }>(), { only: 'all' })
</script>

<template>
  <div class="gallery">
    <section v-if="only === 'all' || only === 'aurora'" class="stage">
      <SgAurora />
      <SgSurface material="soft" class="pane">
        <p class="sg-eyebrow">SgAurora</p>
        <h3 class="sg-heading">Mineral light behind glass</h3>
        <p class="sg-meta">Transform-only drift · paused off-screen and in hidden tabs.</p>
      </SgSurface>
    </section>

    <section v-if="only === 'all' || only === 'particles'" class="stage">
      <SgParticleField />
      <SgSurface material="frosted" class="pane">
        <p class="sg-eyebrow">SgParticleField</p>
        <h3 class="sg-heading">Constellation</h3>
        <p class="sg-meta">Canvas · DPR-capped · runs only when visible.</p>
      </SgSurface>
    </section>

    <SgSpotlight v-if="only === 'all' || only === 'spotlight'" tone="sage" class="stage spot">
      <div class="grid">
        <SgCard
          v-for="n in 3"
          :key="n"
          material="soft"
          :title="['Latency', 'Throughput', 'Errors'][n - 1]"
          description="Move the pointer across the section."
        />
      </div>
    </SgSpotlight>

    <section v-if="only === 'all' || only === 'glow'" class="stage flat">
      <SgGlowBorder tone="sage">
        <SgSurface material="solid" class="pane">
          <p class="sg-eyebrow">SgGlowBorder</p>
          <h3 class="sg-heading">A band of light travels the rim</h3>
          <p class="sg-meta">Registered angle property · still rim when static.</p>
        </SgSurface>
      </SgGlowBorder>
    </section>

    <section v-if="only === 'all' || only === 'text'" class="stage flat">
      <h2 class="sg-title"><SgShimmerText>Thinking through the plan…</SgShimmerText></h2>
    </section>

    <section v-if="only === 'all' || only === 'pointer'" class="stage">
      <SgAurora tone="dawn" :intensity="0.6" />
      <div class="row">
        <div v-tilt class="sg-mat sg-mat--crystal sg-mat--reactive sg-depth-3 tile">v-tilt</div>
        <button
          v-magnetic
          type="button"
          class="sg-mat sg-mat--soft sg-mat--interactive sg-depth-2 tile"
        >
          v-magnetic
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.gallery {
  display: grid;
  gap: 20px;
}

.stage {
  position: relative;
  display: grid;
  min-height: 260px;
  place-items: center;
  overflow: hidden;
  padding: 32px;
  border-radius: var(--r-xl);
  background: var(--ground);
  box-shadow: inset 0 0 0 1px var(--rule-soft);
  isolation: isolate;
}

.stage.flat {
  min-height: 180px;
}

.pane {
  position: relative;
  display: grid;
  gap: 6px;
  width: min(360px, 100%);
  padding: 22px 24px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  width: 100%;
}

.row {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 24px;
}

.tile {
  display: grid;
  width: 160px;
  height: 110px;
  place-items: center;
  border: 0;
  border-radius: var(--r-l);
  color: var(--ink);
  font: inherit;
  font-weight: var(--w-semibold);
}
</style>
