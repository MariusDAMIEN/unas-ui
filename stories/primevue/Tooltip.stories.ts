import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TooltipDemo from '../demos/TooltipDemo.vue'

const meta = {
  title: 'PrimeVue/Tooltip',
  component: TooltipDemo,
  args: {
    text: 'Copies the reference to the clipboard',
    position: 'top',
  },
  argTypes: {
    text: { control: 'text', description: 'Tooltip text.' },
    position: {
      control: 'inline-radio',
      options: ['top', 'bottom', 'left', 'right'],
      description: 'Placement modifier used on the directive.',
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue Tooltip directive (`v-tooltip`), registered once by the Unas UI runtime. It uses the same glass tooltip tokens as SgFact.',
      },
    },
  },
  render: (args) => () => h(TooltipDemo, args),
} satisfies Meta<typeof TooltipDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Top: Story = {}

export const Bottom: Story = {
  args: { position: 'bottom', text: 'Appears below the button' },
}

export const Left: Story = {
  args: { position: 'left', text: 'Appears on the left' },
}
