import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import EffectsGallery from '../demos/EffectsGallery.vue'

const meta = {
  title: 'Effects/Gallery',
  component: EffectsGallery,
  parameters: {
    docs: {
      description: {
        component:
          'Unas Effects (`@unas-ui/core/effects`) — opt-in, decorative, individually removable. Every effect pauses off-screen and in hidden tabs, freezes under the static profile or reduced motion, follows the theme and disappears in forced colours and print.',
      },
    },
  },
  render: (args) => () => h(EffectsGallery, args),
} satisfies Meta<typeof EffectsGallery>

export default meta
type Story = StoryObj<typeof meta>

export const All: Story = { args: { only: 'all' } }
export const Aurora: Story = { args: { only: 'aurora' } }
export const ParticleField: Story = { name: 'Particle field', args: { only: 'particles' } }
export const Spotlight: Story = { args: { only: 'spotlight' } }
export const GlowBorder: Story = { name: 'Glow border', args: { only: 'glow' } }
export const ShimmerText: Story = { name: 'Shimmer text', args: { only: 'text' } }
export const PointerDirectives: Story = { name: 'Tilt & magnetic', args: { only: 'pointer' } }
