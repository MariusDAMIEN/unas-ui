import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SelectButtonDemo from '../demos/SelectButtonDemo.vue'

const meta = {
  title: 'PrimeVue/SelectButton',
  component: SelectButtonDemo,
  args: {
    options: ['Overview', 'Activity', 'Reports'],
    allowEmpty: false,
    ariaLabel: 'View',
  },
  argTypes: {
    options: { control: 'object', description: 'Available option labels.' },
    allowEmpty: {
      control: 'boolean',
      description: 'Allows deselecting the active option.',
    },
    ariaLabel: { control: 'text', description: 'Accessible name of the segmented group.' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue SelectButton dressed by the preset with a recessed track and a raised white active segment. Segments wrap on narrow screens instead of overflowing the page.',
      },
    },
  },
  render: (args) => () => h(SelectButtonDemo, args),
} satisfies Meta<typeof SelectButtonDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AllowEmpty: Story = {
  args: { allowEmpty: true },
}

export const Statuses: Story = {
  args: {
    options: ['All', 'Verified', 'To verify', 'Hypothesis'],
    ariaLabel: 'Status filter',
  },
}
