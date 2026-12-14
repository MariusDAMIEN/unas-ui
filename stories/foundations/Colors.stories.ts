import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ColorsDemo from '../demos/ColorsDemo.vue'

const meta = {
  title: 'Foundations/Colors',
  component: ColorsDemo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Live foundation reference rendered with the Unas UI tokens and runtime.',
      },
    },
  },
  render: () => () => h(ColorsDemo),
} satisfies Meta<typeof ColorsDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
