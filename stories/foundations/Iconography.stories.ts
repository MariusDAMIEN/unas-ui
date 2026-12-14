import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import IconographyDemo from '../demos/IconographyDemo.vue'

const meta = {
  title: 'Foundations/Iconography',
  component: IconographyDemo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Live foundation reference rendered with the Unas UI tokens and runtime.',
      },
    },
  },
  render: () => () => h(IconographyDemo),
} satisfies Meta<typeof IconographyDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
