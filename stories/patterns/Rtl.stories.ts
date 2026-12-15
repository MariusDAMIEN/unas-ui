import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RtlDemo from '../demos/RtlDemo.vue'

const meta = {
  title: 'Patterns/RTL',
  component: RtlDemo,
  args: {
    collapsed: false,
  },
  argTypes: {
    collapsed: {
      control: 'boolean',
      description: 'Icon-only navigation rail above 1000 px; the mobile drawer stays expanded.',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Right-to-left composition of SgAppFrame, SgNavRail (drawer and collapsed rail), SgStepper, SgSpaceButton and SgFact with Arabic labels.',
      },
    },
  },
  render: (args) => () => h(RtlDemo, args),
} satisfies Meta<typeof RtlDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CollapsedRail: Story = {
  name: 'Collapsed rail',
  args: { collapsed: true },
}
