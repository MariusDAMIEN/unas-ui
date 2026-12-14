import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from 'primevue/button'
import ButtonGroup from 'primevue/buttongroup'

const meta = {
  title: 'PrimeVue/ButtonGroup',
  args: {},
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue ButtonGroup joining dressed Buttons into a single segmented action bar.',
      },
    },
  },
  render: (args) => () =>
    h(ButtonGroup, args, {
      default: () => [
        h(Button, { label: 'Day' }),
        h(Button, { label: 'Week', severity: 'secondary' }),
        h(Button, { label: 'Month', severity: 'secondary' }),
      ],
    }),
} satisfies Meta<typeof ButtonGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
