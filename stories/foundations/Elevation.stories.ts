import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ElevationDemo from '../demos/ElevationDemo.vue'

const meta = {
  title: 'Foundations/Elevation & Shadows',
  component: ElevationDemo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Live foundation reference rendered with the Unas UI tokens and runtime.',
      },
    },
  },
  render: () => () => h(ElevationDemo),
} satisfies Meta<typeof ElevationDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
