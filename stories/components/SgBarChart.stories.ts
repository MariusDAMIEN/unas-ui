import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgBarChart, SgSurface } from '@unas-ui/core'

const meta = {
  title: 'Components/SgBarChart',
  component: SgBarChart,
  args: {
    label: 'Weekly energy consumption',
    unit: 'kWh',
    points: [
      { label: 'Mon', value: 640 },
      { label: 'Tue', value: 720 },
      { label: 'Wed', value: 680 },
      { label: 'Thu', value: 810 },
      { label: 'Fri', value: 760 },
      { label: 'Sat', value: 420 },
      { label: 'Sun', value: 390 },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'A responsive bar chart for non-negative values. The data is also available as an accessible table. Use displayValue to format values for the current locale.',
      },
    },
  },
  render: (args) => () =>
    h(
      SgSurface,
      { material: 'solid', style: 'padding: 24px; max-width: 720px' },
      {
        default: () => h(SgBarChart, args, { default: () => 'Energy usage in kWh' }),
      },
    ),
} satisfies Meta<typeof SgBarChart>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Empty: Story = { args: { points: [], emptyLabel: 'No observations yet' } }
export const Zeros: Story = {
  args: {
    points: [
      { label: 'Mon', value: 0 },
      { label: 'Tue', value: 0 },
    ],
  },
}
