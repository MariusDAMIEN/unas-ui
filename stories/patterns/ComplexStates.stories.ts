import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ComplexStates from '../demos/ComplexStatesPattern.vue'

const meta = {
  title: 'Patterns/Complex States',
  component: ComplexStates,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Loading, empty, error, permission-denied and confirmation states designed as one family with consistent spacing and recovery actions.',
      },
    },
  },
  render: () => () => h(ComplexStates),
} satisfies Meta<typeof ComplexStates>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
