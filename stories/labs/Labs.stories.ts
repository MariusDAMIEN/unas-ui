import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import GlassLab from '../demos/GlassLab.vue'

const meta = {
  title: 'Labs/Glass Lab',
  component: GlassLab,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Interactive material laboratory: move the light source (drag or arrow keys), switch backdrops, tune blur / tint / sheen / rim / depth, compare all materials and copy the resulting token overrides.',
      },
    },
  },
  render: () => () => h(GlassLab),
} satisfies Meta<typeof GlassLab>

export default meta
type Story = StoryObj<typeof meta>

export const Lab: Story = {}
