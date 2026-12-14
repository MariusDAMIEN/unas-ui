import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import MaterialsDemo from '../demos/MaterialsDemo.vue'

const meta = {
  title: 'Foundations/Glass & Materials',
  component: MaterialsDemo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Live foundation reference rendered with the Unas UI tokens and runtime.',
      },
    },
  },
  render: () => () => h(MaterialsDemo),
} satisfies Meta<typeof MaterialsDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
