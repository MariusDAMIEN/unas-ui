import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RadiusDemo from '../demos/RadiusDemo.vue'

const meta = {
  title: 'Foundations/Borders & Radius',
  component: RadiusDemo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Live foundation reference rendered with the Unas UI tokens and runtime.',
      },
    },
  },
  render: () => () => h(RadiusDemo),
} satisfies Meta<typeof RadiusDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
