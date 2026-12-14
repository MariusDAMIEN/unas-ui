import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ToggleButton from 'primevue/togglebutton'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/ToggleButton',
  args: {
    modelValue: false,
    onLabel: 'Pinned',
    offLabel: 'Pin',
    onIcon: undefined,
    offIcon: undefined,
    disabled: false,
  },
  argTypes: {
    onLabel: { control: 'text' },
    offLabel: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue ToggleButton (also used inside SelectButton) with tokenized radii, focus ring and density-aware height.',
      },
    },
  },
  render: demo(ToggleButton),
} satisfies Meta<typeof ToggleButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Checked: Story = { args: { modelValue: true } }
export const Disabled: Story = { args: { disabled: true } }
