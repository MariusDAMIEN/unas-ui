import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Slider from 'primevue/slider'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/Slider',
  args: {
    modelValue: 40,
    min: 0,
    max: 100,
    step: 1,
    range: false,
    disabled: false,
    ariaLabel: 'Threshold',
  },
  argTypes: {
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    range: { control: 'boolean' },
    disabled: { control: 'boolean' },
    ariaLabel: { control: 'text', description: 'Accessible name for the slider handle.' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Slider styled with the sage range, visible track and ink handle; supports range selection and keyboard arrow keys.',
      },
    },
  },
  render: demo(Slider),
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Range: Story = {
  args: { range: true },
  render: demo(Slider, { initial: [25, 70] }),
}
export const Disabled: Story = { args: { disabled: true } }
