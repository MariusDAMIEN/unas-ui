import type { Meta, StoryObj } from '@storybook/vue3-vite'
import AutoComplete from 'primevue/autocomplete'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/AutoComplete',
  args: {
    modelValue: '',
    suggestions: ['Atlas', 'Boreal', 'Cinder', 'Delta', 'Ember'],
    placeholder: 'Search a workspace',
    dropdown: true,
    disabled: false,
    invalid: false,
  },
  argTypes: {
    dropdown: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue AutoComplete dressed with Unas UI field tokens and glass overlay. Suggestions are provided by the application.',
      },
    },
  },
  render: demo(AutoComplete),
} satisfies Meta<typeof AutoComplete>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const NoDropdown: Story = { name: 'Without dropdown', args: { dropdown: false } }
export const Disabled: Story = { args: { disabled: true } }
