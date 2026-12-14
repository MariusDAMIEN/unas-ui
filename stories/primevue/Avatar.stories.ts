import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Avatar from 'primevue/avatar'

const meta = {
  title: 'PrimeVue/Avatar',
  args: { label: 'ML', shape: 'circle', size: 'normal' },
  argTypes: {
    label: { control: 'text' },
    shape: { control: 'inline-radio', options: ['square', 'circle'] },
    size: { control: 'inline-radio', options: ['normal', 'large', 'xlarge'] },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Avatar with Unas UI chip surfaces and circular geometry. Use initials or an image; provide alt text on images.',
      },
    },
  },
  render: (args) => () => h(Avatar, args),
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Large: Story = { args: { size: 'large', label: 'AT' } }
export const Square: Story = { args: { shape: 'square', label: 'SW' } }
