import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ToggleSwitchDemo from '../demos/ToggleSwitchDemo.vue'

const meta = {
  title: 'PrimeVue/ToggleSwitch',
  component: ToggleSwitchDemo,
  args: {
    label: 'Email notifications',
    checked: false,
    disabled: false,
  },
  argTypes: {
    label: { control: 'text', description: 'Label bound to the switch input.' },
    checked: { control: 'boolean', description: 'Initial checked state.' },
    disabled: { control: 'boolean', description: 'Disables interaction.' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue ToggleSwitch dressed by the preset: graphite track when off, sage track when on and a white handle.',
      },
    },
  },
  render: (args) => () => h(ToggleSwitchDemo, args),
} satisfies Meta<typeof ToggleSwitchDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}

export const On: Story = {
  args: { checked: true, label: 'Notifications enabled' },
}

export const Disabled: Story = {
  args: { disabled: true },
}
