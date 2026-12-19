<script setup lang="ts">
// Unas UI landing experience — composed only from public components and tokens.
import { ref } from 'vue'
import { Bot, ChartLine, House, Layers, Sparkles } from 'lucide-vue-next'
import {
  GLASS_MATERIALS,
  SgAnimatedNumber,
  SgAnimatedText,
  SgBentoGrid,
  SgBentoItem,
  SgCard,
  SgCodeBlock,
  SgDock,
  SgReveal,
  SgSurface,
  UNAS_UI_VERSION,
  vMagnetic,
  vTilt,
  useSoftGlass,
  type MotionProfile,
} from '@unas-ui/core'
import { SgToolCall, SgTokenUsage } from '@unas-ui/core/ai'
import { SgDonutChart, SgSparkline } from '@unas-ui/core/charts'
import { SgAurora, SgGlowBorder, SgParticleField, SgSpotlight } from '@unas-ui/core/effects'

const glass = useSoftGlass()
const dockActive = ref('home')
const PROFILES: MotionProfile[] = ['static', 'subtle', 'expressive', 'immersive']

const install = `npm install @unas-ui/core primevue vue

// main.ts
import { createApp } from 'vue'
import { createSoftGlass } from '@unas-ui/core/host'
import '@unas-ui/core/style.css'

createApp(App).use(createSoftGlass()).mount('#app')`

const docs = (path: string) => `?path=/docs/${path}`
</script>

<template>
  <div class="showcase">
    <!-- Hero -->
    <section class="hero" aria-labelledby="hero-title">
      <SgAurora :intensity="0.9" />
      <SgParticleField :density="0.35" :link-distance="90" />
      <div class="hero-copy">
        <p class="sg-eyebrow">Unas UI {{ UNAS_UI_VERSION }} · Vue 3 · Open source</p>
        <SgAnimatedText
          id="hero-title"
          as="h1"
          class="hero-title"
          text="Glass that holds the light."
        />
        <SgReveal :delay="350">
          <p class="hero-lead">
            A glass-native design system: five optical materials, physical motion, accessible charts
            and agent interfaces — calm enough for daily work, expressive when you want it.
          </p>
        </SgReveal>
        <SgReveal :delay="500" class="ctas">
          <a v-magnetic class="cta primary" :href="docs('getting-started-quick-start--docs')"
            >Get started</a
          >
          <a v-magnetic class="cta" :href="'?path=/story/labs-glass-lab--lab'"
            >Open the Glass Lab</a
          >
        </SgReveal>
      </div>

      <div class="hero-scene" aria-hidden="true" inert>
        <SgSurface v-tilt material="crystal" radius="xl" :depth="4" reactive class="float f1">
          <p class="sg-eyebrow">Throughput</p>
          <p class="metric">
            <SgAnimatedNumber :value="12840" :from="9000" /> <span class="unit">req/min</span>
          </p>
          <SgSparkline label="Throughput" :values="[40, 52, 48, 61, 58, 70, 74, 82]" :width="200" />
        </SgSurface>
        <SgSurface material="smoked" radius="xl" :depth="5" class="float f2">
          <SgToolCall name="deploy.preview" status="success" :duration="1240" />
          <SgTokenUsage :limit="200000" :segments="[{ label: 'Context', value: 128000 }]" />
        </SgSurface>
        <SgSurface material="soft" radius="xl" :depth="3" liquid class="float f3">
          <p class="sg-eyebrow">Material</p>
          <p class="sg-heading">Soft glass</p>
          <p class="sg-meta">Frost, rim light, depth.</p>
        </SgSurface>
      </div>
    </section>

    <!-- Install -->
    <SgReveal as="section" class="install" aria-labelledby="install-title">
      <div>
        <h2 id="install-title" class="sg-title">Beautiful in three lines.</h2>
        <p class="sg-lead">
          One runtime handles theme, density, contrast, transparency and motion preferences.
          PrimeVue controls are dressed in the same glass, generated at build time for strict
          Content-Security-Policies.
        </p>
      </div>
      <SgCodeBlock :code="install" language="ts" filename="main.ts" />
    </SgReveal>

    <!-- Features -->
    <SgSpotlight tone="sage" as="section" class="features" aria-labelledby="features-title">
      <h2 id="features-title" class="sg-title">Everything moves through glass.</h2>
      <SgBentoGrid :columns="4">
        <SgBentoItem :col-span="2">
          <SgCard
            title="Unas Glass"
            eyebrow="Materials"
            :href="docs('foundations-glass-materials--docs')"
            reactive
          >
            <div class="materials">
              <span
                v-for="m in GLASS_MATERIALS"
                :key="m.name"
                :class="['swatch', 'sg-mat', `sg-mat--${m.name}`, 'sg-depth-2']"
                >{{ m.label.split(' ')[0] }}</span
              >
            </div>
          </SgCard>
        </SgBentoItem>
        <SgBentoItem :col-span="2">
          <SgCard title="Unas Motion" eyebrow="Profiles & springs" reactive>
            <div class="profiles" role="radiogroup" aria-label="Motion profile">
              <button
                v-for="p in PROFILES"
                :key="p"
                type="button"
                role="radio"
                :aria-checked="glass.choices.motionProfile === p"
                class="pill"
                @click="glass.choices.motionProfile = p"
              >
                {{ p }}
              </button>
            </div>
            <p class="small">
              Reduced motion always wins. Applies to CSS, SVG, canvas and JavaScript animations.
            </p>
          </SgCard>
        </SgBentoItem>
        <SgBentoItem :row-span="2">
          <SgCard title="Unas Charts" eyebrow="Accessible SVG">
            <SgDonutChart
              label="Spend by service"
              :size="120"
              :thickness="14"
              :legend="false"
              :segments="[
                { label: 'Compute', value: 42 },
                { label: 'Storage', value: 18 },
                { label: 'Network', value: 11 },
              ]"
            />
            <p class="small">Keyboard exploration and a data table behind every chart.</p>
          </SgCard>
        </SgBentoItem>
        <SgBentoItem :col-span="2">
          <SgGlowBorder class="glow">
            <SgCard title="Unas AI" eyebrow="Agent interfaces" material="solid">
              <p class="small">
                Chat, streaming, prompt input, tool calls and token budgets — provider-agnostic,
                plus
                <code>llms.txt</code> and a machine-readable catalogue for coding agents.
              </p>
            </SgCard>
          </SgGlowBorder>
        </SgBentoItem>
        <SgBentoItem>
          <SgCard title="Accessible by default" eyebrow="WCAG 2.2 AA">
            <p class="small">
              Contrast-tested tokens, reduced transparency, high contrast, forced colours, RTL.
            </p>
          </SgCard>
        </SgBentoItem>
      </SgBentoGrid>
    </SgSpotlight>

    <div class="dock">
      <SgDock
        label="Showcase sections"
        :active="dockActive"
        :items="[
          { id: 'home', label: 'Home', icon: House },
          {
            id: 'glass',
            label: 'Glass Lab',
            icon: Layers,
            href: '?path=/story/labs-glass-lab--lab',
          },
          {
            id: 'motion',
            label: 'Motion Lab',
            icon: Sparkles,
            href: '?path=/story/labs-motion-lab--lab',
          },
          {
            id: 'charts',
            label: 'Charts',
            icon: ChartLine,
            href: '?path=/story/charts-sglinechart--default',
          },
          { id: 'ai', label: 'AI', icon: Bot, href: '?path=/story/ai-command-center--workspace' },
        ]"
        @select="(item) => (dockActive = item.id)"
      />
    </div>
  </div>
</template>

<style scoped>
.showcase {
  display: grid;
  gap: 72px;
  padding-bottom: 96px;
}

.hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  align-items: center;
  gap: 40px;
  min-height: 600px;
  padding: 64px clamp(24px, 5vw, 72px);
  overflow: hidden;
  border-radius: 28px;
  background: var(--ground);
  isolation: isolate;
}

.hero-copy {
  position: relative;
  display: grid;
  gap: 18px;
}

.hero-title {
  margin: 0;
  color: var(--ink);
  font-family: var(--f-display);
  font-size: clamp(40px, 6vw, 76px);
  font-weight: var(--w-display);
  line-height: 1.02;
  letter-spacing: var(--tracking-display);
}

.hero-lead {
  max-width: 46ch;
  margin: 0;
  color: var(--ink-2);
  font-size: var(--t-l);
  line-height: var(--lh-read);
}

.ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.cta {
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: 0 20px;
  border-radius: var(--r-pill);
  background: var(--secondary);
  box-shadow: inset 0 0 0 1px var(--secondary-border);
  color: var(--ink);
  font-weight: var(--w-semibold);
  text-decoration: none;
}

.cta.primary {
  background: var(--primary);
  box-shadow: var(--sg-lift);
  color: var(--primary-fg);
}

.cta:focus-visible,
.pill:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

.hero-scene {
  position: relative;
  height: 440px;
}

.float {
  position: absolute;
  display: grid;
  gap: 8px;
  padding: 20px 22px;
}

.float p {
  margin: 0;
}

.f1 {
  top: 0;
  inset-inline-start: 4%;
  width: 260px;
  z-index: 2;
}

.f2 {
  top: 34%;
  inset-inline-end: 0;
  width: 300px;
  z-index: 3;
}

.f3 {
  bottom: 0;
  inset-inline-start: 18%;
  width: 230px;
  z-index: 1;
}

.metric {
  color: var(--ink);
  font-size: var(--t-2xl);
  font-weight: var(--w-semibold);
}

.metric .unit {
  color: var(--ink-3);
  font-size: var(--t-s);
  font-weight: var(--w-regular);
}

.install {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  align-items: center;
  gap: 40px;
}

.install .sg-title,
.install .sg-lead,
.features .sg-title {
  margin: 0 0 12px;
}

.features {
  display: grid;
  gap: 24px;
  padding: 40px;
  border-radius: 28px;
  background: var(--sg-well);
}

.materials {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px;
  border-radius: var(--r-l);
  background:
    radial-gradient(50% 90% at 15% 30%, #9fb7a8, transparent 70%),
    radial-gradient(50% 90% at 85% 70%, #e2bf98, transparent 70%), var(--ground);
}

.swatch {
  display: grid;
  min-width: 72px;
  height: 56px;
  place-items: center;
  padding: 0 10px;
  border-radius: var(--r-m);
  color: var(--ink);
  font-size: var(--t-xs);
  font-weight: var(--w-semibold);
}

.profiles {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pill {
  padding: 5px 12px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--chip);
  color: var(--ink-2);
  font: inherit;
  font-size: var(--t-s);
  text-transform: capitalize;
  cursor: pointer;
}

.pill[aria-checked='true'] {
  background: var(--sg-active);
  box-shadow: var(--sg-press);
  color: var(--ink);
  font-weight: var(--w-semibold);
}

.small {
  margin: 10px 0 0;
  color: var(--ink-2);
  font-size: var(--t-s);
}

.glow {
  display: grid;
  height: 100%;
}

.dock {
  position: sticky;
  bottom: 20px;
  display: flex;
  justify-content: center;
  z-index: 10;
}

@media (max-width: 900px) {
  .hero,
  .install {
    grid-template-columns: 1fr;
  }
  .hero-scene {
    height: 420px;
  }
  .features {
    padding: 20px;
  }
}

@media (max-width: 480px) {
  .hero {
    padding: 40px 20px;
  }
  .f2 {
    width: 240px;
  }
  .f1 {
    width: 220px;
  }
}
</style>
