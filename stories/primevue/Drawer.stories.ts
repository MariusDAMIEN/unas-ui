import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DrawerDemo from '../demos/DrawerDemo.vue'

const meta = {
  title: 'PrimeVue/Drawer',
  component: DrawerDemo,
  args: { title: 'Item details', position: 'right' },
  argTypes: {
    title: { control: 'text', description: 'Title used to name the drawer.' },
    position: {
      control: 'inline-radio',
      options: ['right', 'left', 'top', 'bottom'],
      description: 'Edge from which the drawer slides in.',
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue Drawer dressed by the preset. Right drawers float with a 12 px margin and 26 px radius; all edges use the glass overlay material.',
      },
    },
  },
  render: (args) => () => h(DrawerDemo, args),
} satisfies Meta<typeof DrawerDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Right: Story = {}

export const Left: Story = {
  args: { position: 'left', title: 'Filters' },
}
