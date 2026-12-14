import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import FormsPattern from '../demos/FormsPattern.vue'

const meta = {
  title: 'Patterns/Forms',
  component: FormsPattern,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A generic composition built with the real Unas UI components.',
      },
    },
  },
  render: () => () => h(FormsPattern),
} satisfies Meta<typeof FormsPattern>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
