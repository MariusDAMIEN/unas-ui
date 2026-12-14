import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ProgressBar from 'primevue/progressbar'

const meta = {
  title: 'PrimeVue/ProgressBar',
  args: { value: 62, mode: 'determinate', showValue: false },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100 } },
    mode: { control: 'inline-radio', options: ['determinate', 'indeterminate'] },
    showValue: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'PrimeVue ProgressBar with tokenized track, sage value bar and pill radius.',
      },
    },
  },
  render: (args) => () => h(ProgressBar, args),
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Indeterminate: Story = { args: { mode: 'indeterminate' } }
export const WithLabel: Story = { name: 'With label', args: { showValue: true, value: 74 } }
