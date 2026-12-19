// @vitest-environment node
// Server-side rendering without any DOM: the runtime and components from every entry must render to a string
// without touching document/window/matchMedia/IntersectionObserver, and must not withhold content (no
// pending/hidden reveal state in server markup).
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import { createSoftGlass } from '../softglass'
import SgAnimatedNumber from '../components/SgAnimatedNumber.vue'
import SgAnimatedText from '../components/SgAnimatedText.vue'
import SgAurora from '../components/SgAurora.vue'
import SgBentoGrid from '../components/SgBentoGrid.vue'
import SgBentoItem from '../components/SgBentoItem.vue'
import SgCard from '../components/SgCard.vue'
import SgChatMessage from '../components/SgChatMessage.vue'
import SgDock from '../components/SgDock.vue'
import SgDonutChart from '../components/SgDonutChart.vue'
import SgGlowBorder from '../components/SgGlowBorder.vue'
import SgLineChart from '../components/SgLineChart.vue'
import SgParticleField from '../components/SgParticleField.vue'
import SgPromptInput from '../components/SgPromptInput.vue'
import SgReveal from '../components/SgReveal.vue'
import SgSparkline from '../components/SgSparkline.vue'
import SgSpotlight from '../components/SgSpotlight.vue'
import SgSurface from '../components/SgSurface.vue'
import SgTokenUsage from '../components/SgTokenUsage.vue'
import SgToolCall from '../components/SgToolCall.vue'

async function render(component: ReturnType<typeof defineComponent>) {
  const app = createSSRApp(component)
  app.use(createSoftGlass({ storage: null }))
  return renderToString(app)
}

describe('SSR without a DOM', () => {
  it('runs in an environment without document or window', () => {
    expect(typeof document).toBe('undefined')
    expect(typeof window).toBe('undefined')
  })

  it('renders glass, motion, charts, AI and effects components', async () => {
    const html = await render(
      defineComponent({
        setup: () => () =>
          h('main', [
            h(SgSpotlight, null, () => [
              h(SgAurora),
              h(SgParticleField),
              h(SgGlowBorder, null, () =>
                h(SgSurface, { material: 'smoked', reactive: true, liquid: true }, () => 'Glass'),
              ),
            ]),
            h(SgReveal, null, () => h(SgCard, { title: 'Card', href: '/x' }, () => 'Body')),
            h(SgAnimatedText, { text: 'Glass that holds the light', as: 'h1' }),
            h(SgAnimatedNumber, { value: 1234, from: 0, locale: 'en-US' }),
            h(SgBentoGrid, null, () => h(SgBentoItem, { colSpan: 2 }, () => 'Tile')),
            h(SgLineChart, {
              label: 'Requests',
              labels: ['a', 'b'],
              series: [{ name: 'R', values: [1, 2] }],
            }),
            h(SgSparkline, { label: 'CPU', values: [1, 3, 2] }),
            h(SgDonutChart, { label: 'Spend', segments: [{ label: 'A', value: 1 }] }),
            h(SgChatMessage, { role: 'assistant', streaming: true }, () => 'Hi'),
            h(SgToolCall, { name: 'metrics.query', status: 'running', args: { a: 1 } }),
            h(SgTokenUsage, { limit: 10, segments: [{ label: 'In', value: 4 }] }),
            h(SgPromptInput, { modelValue: '' }),
            h(SgDock, { items: [{ id: 'a', label: 'Home' }] }),
          ]),
      }),
    )
    expect(html).toContain('Glass')
    expect(html).toContain('sg-mat--smoked')
    expect(html).toContain('Glass that holds the light')
    // Final values and data are in the server markup (accessible before hydration).
    expect(html).toContain('1,234')
    expect(html).toContain('<table')
  })

  it('never renders a hidden reveal or pending chart state on the server', async () => {
    const html = await render(
      defineComponent({
        setup: () => () =>
          h('div', [
            h(SgReveal, null, () => 'Visible'),
            h(SgAnimatedText, { text: 'Visible text' }),
            h(SgLineChart, { label: 'L', labels: ['a'], series: [{ name: 'S', values: [1] }] }),
          ]),
      }),
    )
    expect(html).not.toContain('data-state="pending"')
    expect(html).not.toContain('is-pending')
  })
})
