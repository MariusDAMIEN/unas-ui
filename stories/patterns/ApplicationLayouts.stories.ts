import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ApplicationLayoutPattern from '../demos/ApplicationLayoutPattern.vue'

const meta = {
  title: 'Patterns/Application layouts',
  component: ApplicationLayoutPattern,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A generic composition built with the real Unas UI components.',
      },
    },
  },
  render: () => () => h(ApplicationLayoutPattern),
} satisfies Meta<typeof ApplicationLayoutPattern>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
