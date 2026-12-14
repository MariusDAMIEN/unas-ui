import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Authentication from '../demos/AuthenticationPattern.vue'

const meta = {
  title: 'Patterns/Authentication',
  component: Authentication,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Sign in, sign up, password reset and two-factor verification screens sharing one card layout, validation patterns and live status alerts.',
      },
    },
  },
  render: () => () => h(Authentication),
} satisfies Meta<typeof Authentication>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
