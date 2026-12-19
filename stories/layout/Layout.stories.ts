import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgDock } from '@unas-ui/core'
import LayoutDemo from '../demos/LayoutDemo.vue'

const meta = {
  title: 'Components/SgBentoGrid',
  component: LayoutDemo,
  parameters: {
    docs: {
      description: {
        component:
          'SgBentoGrid / SgBentoItem: a dense mosaic that reflows by its own width (container queries) and collapses to a single column in source order. Shown with SgDock — a magnifying glass dock with roving tabindex, aria-current and tooltips on hover and focus.',
      },
    },
  },
  render: () => () => h(LayoutDemo),
} satisfies Meta<typeof LayoutDemo>

export default meta
type Story = StoryObj<typeof meta>

export const BentoAndDock: Story = { name: 'Bento grid & dock' }

export const DockVertical: Story = {
  name: 'Dock · vertical',
  render: () => () =>
    h(SgDock, {
      orientation: 'vertical',
      active: 'b',
      items: [
        { id: 'a', label: 'Inbox' },
        { id: 'b', label: 'Projects' },
        { id: 'c', label: 'Calendar' },
      ],
    }),
}
