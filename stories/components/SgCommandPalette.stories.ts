import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CommandPaletteDemo from '../demos/CommandPaletteDemo.vue'

const meta = {
  title: 'Components/SgCommandPalette',
  component: CommandPaletteDemo,
  args: {
    variant: 'default',
    triggerLabel: 'Open command palette',
    placeholder: undefined,
    emptyText: undefined,
    ariaLabel: undefined,
    openInitially: false,
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['default', 'grouped', 'disabled', 'empty'],
      description: 'Fixture groups shown by the demo story.',
    },
    triggerLabel: {
      control: 'text',
      description: 'Label of the trigger button (demo host only).',
    },
    placeholder: {
      control: 'text',
      description: 'Search placeholder; defaults to the localized label.',
    },
    emptyText: {
      control: 'text',
      description: 'Empty state text; defaults to the localized label.',
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name of the palette; defaults to the localized label.',
    },
    openInitially: {
      control: 'boolean',
      description: 'Opens the palette on mount (used by the Empty story).',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Accessible command palette following the WAI-ARIA combobox + listbox pattern. Filtering is case and diacritic insensitive, the arrow keys wrap while skipping disabled entries, the dialog is teleported to the body, traps focus, makes the background inert and returns focus to the trigger when closed.',
      },
    },
  },
  render: (args) => () => h(CommandPaletteDemo, args),
} satisfies Meta<typeof CommandPaletteDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { variant: 'default' },
}

export const Grouped: Story = {
  args: { variant: 'grouped' },
}

export const DisabledItems: Story = {
  name: 'Disabled items',
  args: { variant: 'disabled' },
}

export const Empty: Story = {
  name: 'Empty / No results',
  args: { variant: 'empty', openInitially: true },
}
