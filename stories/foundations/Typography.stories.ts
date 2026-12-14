import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TypographyDemo from '../demos/TypographyDemo.vue'

const meta = {
  title: 'Foundations/Typography',
  component: TypographyDemo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Live foundation reference rendered with the Unas UI tokens and runtime.',
      },
    },
  },
  render: () => () => h(TypographyDemo),
} satisfies Meta<typeof TypographyDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
