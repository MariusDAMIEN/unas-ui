import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SimulationPattern from '../demos/SimulationPattern.vue'

const meta = {
  title: 'Patterns/Interactive simulation',
  component: SimulationPattern,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'An illustrative energy scenario combining selectable flow stages, responsive charts and live controls. The model is deliberately simplified and is not an engineering calculation.',
      },
    },
  },
  render: () => () => h(SimulationPattern),
} satisfies Meta<typeof SimulationPattern>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
