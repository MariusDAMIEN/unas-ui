import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import NavigationPattern from '../demos/NavigationPattern.vue'

const meta = {
  title: 'Patterns/Navigation',
  component: NavigationPattern,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A generic composition built with the real Unas UI components.',
      },
    },
  },
  render: () => () => h(NavigationPattern),
} satisfies Meta<typeof NavigationPattern>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
