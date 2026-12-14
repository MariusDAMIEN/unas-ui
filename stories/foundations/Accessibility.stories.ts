import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import AccessibilityDemo from '../demos/AccessibilityDemo.vue'

const meta = {
  title: 'Foundations/Accessibility',
  component: AccessibilityDemo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Live foundation reference rendered with the Unas UI tokens and runtime.',
      },
    },
  },
  render: () => () => h(AccessibilityDemo),
} satisfies Meta<typeof AccessibilityDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
