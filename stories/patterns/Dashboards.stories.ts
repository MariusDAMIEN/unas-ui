import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DashboardPattern from '../demos/DashboardPattern.vue'

const meta = {
  title: 'Patterns/Dashboards',
  component: DashboardPattern,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A generic composition built with the real Unas UI components.',
      },
    },
  },
  render: () => () => h(DashboardPattern),
} satisfies Meta<typeof DashboardPattern>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
