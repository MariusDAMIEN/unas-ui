import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import MotionDemo from '../demos/MotionDemo.vue'

const meta = {
  title: 'Foundations/Motion',
  component: MotionDemo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Live foundation reference rendered with the Unas UI tokens and runtime.',
      },
    },
  },
  render: () => () => h(MotionDemo),
} satisfies Meta<typeof MotionDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
