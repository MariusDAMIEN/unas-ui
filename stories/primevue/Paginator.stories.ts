import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Paginator from 'primevue/paginator'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/Paginator',
  args: {
    totalRecords: 120,
    rows: 10,
    first: 0,
    pageLinkSize: 5,
    template: 'FirstPagePrevPageNextPageLast',
  },
  argTypes: {
    totalRecords: { control: 'number' },
    rows: { control: 'number' },
    first: { control: 'number' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Paginator styled as compact token-sized buttons; also used by DataTable when pagination is enabled.',
      },
    },
  },
  render: demo(Paginator, { model: 'first', initial: 0 }),
} satisfies Meta<typeof Paginator>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
