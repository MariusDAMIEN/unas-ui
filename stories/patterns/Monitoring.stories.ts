import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Monitoring from '../demos/MonitoringPattern.vue'

const meta = {
  title: 'Patterns/Monitoring',
  component: Monitoring,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Supervision dashboard with simulated live metrics, service status, endpoint latency table and an operational event timeline.',
      },
    },
  },
  render: () => () => h(Monitoring),
} satisfies Meta<typeof Monitoring>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
