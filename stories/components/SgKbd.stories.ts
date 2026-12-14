import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgKbd } from '@unas-ui/core'

const meta = {
  title: 'Components/SgKbd',
  component: SgKbd,
  args: { keys: 'mod+K' },
  argTypes: {
    keys: {
      control: 'text',
      description:
        'Key sequence separated by `+`. `mod` renders ⌘ on Apple platforms and Ctrl elsewhere, with the matching spoken label.',
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Keyboard shortcut display. The visible glyphs are hidden from assistive technologies and replaced by a spoken version of the sequence.',
      },
    },
  },
} satisfies Meta<typeof SgKbd>

export default meta
type Story = StoryObj<typeof meta>

export const CommandPalette: Story = {
  args: { keys: 'mod+K' },
}

export const Escape: Story = {
  args: { keys: 'Escape' },
}

export const ShiftModP: Story = {
  args: { keys: 'mod+Shift+P' },
}
