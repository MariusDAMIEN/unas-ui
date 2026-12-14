import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SpacingDemo from '../demos/SpacingDemo.vue'

const meta = {
  title: 'Foundations/Spacing',
  component: SpacingDemo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Live foundation reference rendered with the Unas UI tokens and runtime.',
      },
    },
  },
  render: () => () => h(SpacingDemo),
} satisfies Meta<typeof SpacingDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
