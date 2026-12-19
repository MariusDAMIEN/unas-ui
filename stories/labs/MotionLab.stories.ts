import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import MotionLab from '../demos/MotionLab.vue'

const meta = {
  title: 'Labs/Motion Lab',
  component: MotionLab,
  parameters: {
    docs: {
      description: {
        component:
          'Spring designer with live curve, settle time, overshoot and damping ratio; playback with slow motion; the four motion profiles wired to the real runtime; presence presets and a FLIP list. Copy the generated CSS or WAAPI code.',
      },
    },
  },
  render: () => () => h(MotionLab),
} satisfies Meta<typeof MotionLab>

export default meta
type Story = StoryObj<typeof meta>

export const Lab: Story = {}
