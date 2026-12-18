import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ShowcaseHome from '../demos/ShowcaseHome.vue'

const meta = {
  title: 'Showcases/Home',
  component: ShowcaseHome,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The Unas UI landing experience, composed only from public components: layered glass hero, motion profiles, effects, charts and AI components.',
      },
    },
  },
  render: () => () => h(ShowcaseHome),
} satisfies Meta<typeof ShowcaseHome>

export default meta
type Story = StoryObj<typeof meta>

export const Home: Story = {}
