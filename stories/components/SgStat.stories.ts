import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { Activity } from 'lucide-vue-next'
import { SgStat } from '@unas-ui/core'

const meta = {
  title: 'Components/SgStat',
  component: SgStat,
  args: {
    label: 'Active workspaces',
    value: '128',
    unit: '',
    hint: 'Updated 2 minutes ago',
    delta: '',
    deltaTone: 'neutral',
    deltaLabel: '',
  },
  argTypes: {
    label: { control: 'text', description: 'Metric label.' },
    value: { control: 'text', description: 'Primary value.' },
    unit: { control: 'text', description: 'Optional unit.' },
    hint: { control: 'text', description: 'Contextual hint.' },
    delta: { control: 'text', description: 'Change text, e.g. "12%"."' },
    deltaTone: {
      control: 'inline-radio',
      options: ['positive', 'negative', 'neutral'],
      description: 'Tone of the delta; always paired with a glyph and text.',
    },
    deltaLabel: { control: 'text', description: 'Visually hidden context for the delta.' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Compact metric block for dashboards and monitoring views. Values use tabular figures and deltas pair a directional glyph with text so meaning never depends on colour alone.',
      },
    },
  },
  render: (args) => () => h(SgStat, args),
} satisfies Meta<typeof SgStat>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithDelta: Story = {
  name: 'With delta',
  args: {
    label: 'Monthly consumption',
    value: '5,900',
    unit: 'kWh',
    delta: '4.2%',
    deltaTone: 'negative',
    deltaLabel: 'compared with last month',
    hint: 'Updated today',
  },
}

export const Positive: Story = {
  args: {
    label: 'Uptime',
    value: '99.98',
    unit: '%',
    delta: '0.04%',
    deltaTone: 'positive',
    deltaLabel: 'over the last 30 days',
    hint: 'All regions',
  },
}

export const WithIcon: Story = {
  name: 'With icon',
  args: { label: 'Requests per minute', value: '1,284', hint: 'Peak today: 1,910' },
  render: (args) => () =>
    h(SgStat, args, {
      icon: () => h(Activity, { size: 16, 'stroke-width': 1.6 }),
    }),
}
