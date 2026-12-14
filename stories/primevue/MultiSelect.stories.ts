import type { Meta, StoryObj } from '@storybook/vue3-vite'
import MultiSelect from 'primevue/multiselect'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/MultiSelect',
  args: {
    modelValue: ['Design'],
    options: ['Design', 'Engineering', 'Operations', 'Research'],
    placeholder: 'Select domains',
    filter: true,
    display: 'chip',
    disabled: false,
    invalid: false,
  },
  argTypes: {
    filter: { control: 'boolean' },
    display: { control: 'inline-radio', options: ['combo', 'chip'] },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue MultiSelect using the shared field tokens, glass overlay and pill chips from the catalog.',
      },
    },
  },
  render: demo(MultiSelect),
} satisfies Meta<typeof MultiSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Combo: Story = { args: { display: 'combo', modelValue: ['Design', 'Operations'] } }
export const Disabled: Story = { args: { disabled: true } }
