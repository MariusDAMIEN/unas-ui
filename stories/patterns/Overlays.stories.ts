import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import OverlaysPattern from '../demos/OverlaysPattern.vue'

const meta = {
  title: 'Patterns/Overlays',
  component: OverlaysPattern,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A generic composition built with the real Unas UI components.',
      },
    },
  },
  render: () => () => h(OverlaysPattern),
} satisfies Meta<typeof OverlaysPattern>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
