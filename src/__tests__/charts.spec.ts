// Unas Charts: geometry helpers and the accessible contract of each chart.
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  areaPath,
  linearPath,
  makeFormatter,
  monotonePath,
  niceTicks,
  segments,
  seriesColor,
} from '../charts/scale'
import SgDonutChart from '../components/SgDonutChart.vue'
import SgLineChart from '../components/SgLineChart.vue'
import SgProgressRing from '../components/SgProgressRing.vue'
import SgSparkline from '../components/SgSparkline.vue'

afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.className = ''
})

describe('scale helpers', () => {
  it('produces nice, covering ticks', () => {
    expect(niceTicks(0, 1330, 4)).toEqual([0, 500, 1000, 1500])
    expect(niceTicks(21.4, 22.8, 4)).toEqual([21, 21.5, 22, 22.5, 23])
    expect(niceTicks(5, 5)).toContain(5)
    expect(niceTicks(0, 0)).toEqual([0, 1])
    expect(niceTicks(Number.NaN, 3)).toEqual([0])
  })

  it('splits series on missing values', () => {
    const runs = segments([
      { x: 0, y: 0 },
      null,
      { x: 2, y: 2 },
      { x: 3, y: Number.NaN },
      { x: 4, y: 1 },
    ])
    expect(runs.map((r) => r.length)).toEqual([1, 1, 1])
  })

  it('never overshoots with monotone smoothing (control points stay within neighbour bounds)', () => {
    const pts = [
      { x: 0, y: 10 },
      { x: 10, y: 10 },
      { x: 20, y: 50 },
      { x: 30, y: 50 },
    ]
    const ys = [...monotonePath(pts).matchAll(/-?[\d.]+,(-?[\d.]+)/g)].map((m) => Number(m[1]))
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(10)
    expect(Math.max(...ys)).toBeLessThanOrEqual(50)
  })

  it('builds line and area paths', () => {
    const line = linearPath([
      { x: 0, y: 5 },
      { x: 10, y: 1 },
    ])
    expect(line).toBe('M0,5L10,1')
    expect(
      areaPath(
        line,
        [
          { x: 0, y: 5 },
          { x: 10, y: 1 },
        ],
        20,
      ),
    ).toBe('M0,5L10,1L10,20L0,20Z')
  })

  it('formats with Intl options or a function and cycles chart colours', () => {
    expect(makeFormatter({ style: 'percent' }, 'en-US')(0.25)).toBe('25%')
    expect(makeFormatter((v) => `${v} ms`)(3)).toBe('3 ms')
    expect(seriesColor(7)).toBe('var(--chart-2)')
    expect(seriesColor(0, 'red')).toBe('red')
  })
})

const base = {
  label: 'Requests',
  labels: ['Mon', 'Tue', 'Wed'],
  series: [
    { name: 'Requests', values: [10, null, 30] },
    { name: 'Errors', values: [1, 2, 3] },
  ],
}

describe('SgLineChart', () => {
  it('renders a complete visually hidden data table with gaps as dashes', () => {
    const wrapper = mount(SgLineChart, { props: { ...base, locale: 'en-US' } })
    const rows = wrapper.findAll('tbody tr').map((r) => r.findAll('th,td').map((c) => c.text()))
    expect(rows).toEqual([
      ['Mon', '10', '1'],
      ['Tue', '—', '2'],
      ['Wed', '30', '3'],
    ])
    expect(wrapper.get('table caption').text()).toBe('Requests')
  })

  it('splits a series with gaps into separate line segments', () => {
    const wrapper = mount(SgLineChart, { props: base })
    expect(wrapper.findAll('.series')[0]!.findAll('.line')).toHaveLength(2)
  })

  it('is keyboard explorable with a polite summary and emits select', async () => {
    const wrapper = mount(SgLineChart, { props: { ...base, locale: 'en-US' } })
    const plot = wrapper.get('.plot')
    expect(plot.attributes('tabindex')).toBe('0')
    await plot.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Mon: Requests 10, Errors 1')
    await plot.trigger('keydown', { key: 'End' })
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Wed: Requests 30, Errors 3')
    await plot.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('select')?.[0]).toEqual([2])
    await plot.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('.tooltip').exists()).toBe(false)
  })

  it('shows the empty state without a plot', () => {
    const wrapper = mount(SgLineChart, { props: { ...base, series: [] } })
    expect(wrapper.find('.plot').exists()).toBe(false)
    expect(wrapper.text()).toContain('No data available')
  })

  it('renders lines fully without JavaScript animation (SSR/static) and only hides them pending a reveal', async () => {
    document.documentElement.className = 'sg-motion-static'
    const still = mount(SgLineChart, { props: base })
    await nextTick()
    expect(still.classes()).toContain('is-idle')
    document.documentElement.className = 'sg-motion-subtle'
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
    const animated = mount(SgLineChart, { props: base })
    await nextTick()
    expect(animated.classes()).toContain('is-pending')
  })
})

describe('SgSparkline', () => {
  it('summarises the trend in its accessible name', () => {
    const wrapper = mount(SgSparkline, {
      props: { label: 'CPU', values: [10, 30, 20, 40], locale: 'en-US' },
    })
    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('CPU: rising, from 10 to 40 (min 10, max 40)')
  })

  it('handles empty data', () => {
    const wrapper = mount(SgSparkline, { props: { label: 'CPU', values: [null] } })
    expect(wrapper.attributes('aria-label')).toBe('CPU: no data')
    expect(wrapper.find('.none').exists()).toBe(true)
  })
})

describe('SgDonutChart', () => {
  it('lists every segment with its value and share, ignoring invalid values', () => {
    const wrapper = mount(SgDonutChart, {
      props: {
        label: 'Spend',
        locale: 'en-US',
        segments: [
          { label: 'A', value: 3 },
          { label: 'B', value: 1 },
          { label: 'Bad', value: -2 },
        ],
      },
    })
    const items = wrapper.findAll('.legend li')
    expect(items).toHaveLength(2)
    expect(items[0]!.text()).toContain('A')
    expect(wrapper.get('.total').text()).toBe('4')
    expect(wrapper.findAll('.arc')).toHaveLength(2)
  })
})

describe('SgProgressRing', () => {
  it('exposes a determinate progressbar with bounds and value text', () => {
    const wrapper = mount(SgProgressRing, { props: { label: 'Upload', value: 30, max: 60 } })
    expect(wrapper.attributes()).toMatchObject({
      role: 'progressbar',
      'aria-label': 'Upload',
      'aria-valuemin': '0',
      'aria-valuemax': '60',
      'aria-valuenow': '30',
      'aria-valuetext': '50%',
    })
  })

  it('is busy and value-less when indeterminate, and clamps out-of-range values', () => {
    const busy = mount(SgProgressRing, { props: { label: 'Sync' } })
    expect(busy.attributes('aria-busy')).toBe('true')
    expect(busy.attributes('aria-valuenow')).toBeUndefined()
    const over = mount(SgProgressRing, { props: { label: 'Disk', value: 140 } })
    expect(over.get('.bar').attributes('stroke-dasharray')).toBe('100 100')
  })
})
