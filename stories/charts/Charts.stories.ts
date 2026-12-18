import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgDonutChart, SgLineChart, SgProgressRing, SgSparkline } from '@unas-ui/core/charts'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const meta = {
  title: 'Charts/SgLineChart',
  component: SgLineChart,
  args: {
    label: 'Requests and errors, last 7 days',
    labels: days,
    series: [
      { name: 'Requests', values: [820, 932, 901, 1290, 1330, 1120, 1210] },
      { name: 'Cached', values: [420, 512, 498, 760, 801, 640, 700] },
    ],
    area: true,
    smooth: true,
    height: 240,
  },
  argTypes: {
    area: { control: 'boolean', description: 'Fill under each line.' },
    smooth: { control: 'boolean', description: 'Monotone smoothing — never overshoots the data.' },
    height: { control: { type: 'range', min: 140, max: 420, step: 10 } },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Dependency-free SVG line/area chart (`@unas-ui/core/charts`). Gaps for `null`, nice ticks, glass tooltip, arrow-key exploration with a polite live summary, and a visually hidden data table. Lines draw in on first view according to the motion profile.',
      },
    },
  },
} satisfies Meta<typeof SgLineChart>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithGaps: Story = {
  name: 'Missing values',
  args: {
    label: 'Sensor temperature',
    series: [{ name: 'Temperature', values: [21.4, 21.9, null, null, 22.8, 22.1, 21.7] }],
    area: false,
    format: { maximumFractionDigits: 1 },
  },
}

export const Empty: Story = { args: { series: [] } }

export const Sparklines: Story = {
  render: () => () =>
    h('div', { style: 'display:flex;gap:28px;align-items:center;flex-wrap:wrap' }, [
      h(SgSparkline, { label: 'CPU', values: [32, 41, 38, 52, 61, 58, 66, 72] }),
      h(SgSparkline, {
        label: 'Error rate',
        values: [4, 3, 5, 2, 2, 1, 1, 0.5],
        color: 'var(--chart-6)',
      }),
      h(SgSparkline, { label: 'Queue', values: [8, 8, 9, null, 7, 6, 6], color: 'var(--chart-3)' }),
    ]),
}

export const Donut: Story = {
  render: () => () =>
    h(
      SgDonutChart,
      {
        label: 'Spend by service',
        caption: 'k€ / month',
        segments: [
          { label: 'Compute', value: 42 },
          { label: 'Storage', value: 18 },
          { label: 'Network', value: 11 },
          { label: 'Observability', value: 7 },
        ],
      },
      () => 'Illustrative values',
    ),
}

export const ProgressRings: Story = {
  name: 'Progress rings',
  render: () => () =>
    h('div', { style: 'display:flex;gap:24px;align-items:center' }, [
      h(SgProgressRing, { label: 'Upload', value: 72 }),
      h(SgProgressRing, { label: 'Disk', value: 91, tone: 'danger', size: 72, thickness: 6 }),
      h(SgProgressRing, {
        label: 'Healthy nodes',
        value: 12,
        max: 12,
        tone: 'success',
        valueText: '12/12',
      }),
      h(SgProgressRing, { label: 'Syncing' }),
    ]),
}
