import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Skeleton from 'primevue/skeleton'

const meta = {
  title: 'PrimeVue/Skeleton',
  args: { shape: 'rectangle', width: '16rem', height: '1rem', animation: 'pulse' },
  argTypes: {
    shape: { control: 'inline-radio', options: ['rectangle', 'circle'] },
    animation: { control: 'inline-radio', options: ['pulse', 'wave', 'none'] },
    width: { control: 'text' },
    height: { control: 'text' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Skeleton for loading placeholders, using well surfaces and the pulse animation that respects reduced motion.',
      },
    },
  },
  render: (args) => () => h(Skeleton, args),
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Circle: Story = { args: { shape: 'circle', width: '3rem', height: '3rem' } }
export const Wave: Story = { args: { animation: 'wave', width: '20rem', height: '4rem' } }
