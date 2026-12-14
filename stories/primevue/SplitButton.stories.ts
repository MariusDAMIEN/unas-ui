import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SplitButton from 'primevue/splitbutton'

const meta = {
  title: 'PrimeVue/SplitButton',
  args: {
    label: 'Publish',
    severity: 'secondary',
    outlined: false,
    disabled: false,
    model: [
      { label: 'Publish and notify', icon: undefined },
      { label: 'Schedule publication' },
      { label: 'Save as draft' },
    ],
  },
  argTypes: {
    label: { control: 'text' },
    severity: { control: 'inline-radio', options: ['primary', 'secondary', 'warn'] },
    outlined: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue SplitButton combining a primary action and an overflow menu styled by the preset.',
      },
    },
  },
  render: (args) => () => h(SplitButton, args),
} satisfies Meta<typeof SplitButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Disabled: Story = { args: { disabled: true } }
