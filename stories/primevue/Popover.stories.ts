import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PopoverDemo from '../demos/PopoverDemo.vue'

const meta = {
  title: 'PrimeVue/Popover',
  component: PopoverDemo,
  args: { triggerLabel: 'Show details' },
  argTypes: {
    triggerLabel: { control: 'text', description: 'Label of the trigger button in the demo.' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue Popover dressed by the preset: glass panel with 18 px radius, floating shadow and no arrow. It is anchored to its trigger and closes on Escape or outside click.',
      },
    },
  },
  render: (args) => () => h(PopoverDemo, args),
} satisfies Meta<typeof PopoverDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomTrigger: Story = {
  args: { triggerLabel: 'Inspect' },
}
