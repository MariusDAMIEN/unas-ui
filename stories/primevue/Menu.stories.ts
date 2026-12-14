import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import MenuDemo from '../demos/MenuDemo.vue'

const meta = {
  title: 'PrimeVue/Menu',
  component: MenuDemo,
  args: { triggerLabel: 'Actions' },
  argTypes: {
    triggerLabel: { control: 'text', description: 'Label of the trigger button in the demo.' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue Menu popup dressed by the preset: glass overlay surface, floating shadow, rounded option rows and keyboard navigation.',
      },
    },
  },
  render: (args) => () => h(MenuDemo, args),
} satisfies Meta<typeof MenuDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomTrigger: Story = {
  args: { triggerLabel: 'More' },
}
