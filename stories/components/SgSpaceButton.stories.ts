import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SpaceButtonDemo from '../demos/SpaceButtonDemo.vue'

const meta = {
  title: 'Components/SgSpaceButton',
  component: SpaceButtonDemo,
  args: {
    name: 'Studio workspace',
    initials: 'SW',
    detail: 'Owner · 4 members',
    expanded: false,
    mode: 'button',
  },
  argTypes: {
    name: {
      control: 'text',
      description: 'Workspace or space name (clamped to two lines).',
    },
    initials: {
      control: 'text',
      description: 'Initials displayed in the circular avatar.',
    },
    detail: {
      control: 'text',
      description: 'Single-line detail text.',
    },
    expanded: {
      control: 'boolean',
      description: 'Sets aria-expanded on the button wiring.',
    },
    mode: {
      control: 'inline-radio',
      options: ['button', 'select'],
      description: 'Story helper: button wiring with a menu or native select wiring.',
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Entity selector button with an initials avatar, a two-line name, detail text and a chevron. It supports two wirings: a button that opens an application menu, or a wrapper around a transparent native select that carries the accessible name and value.',
      },
    },
  },
  render: (args) => () => h(SpaceButtonDemo, args),
} satisfies Meta<typeof SpaceButtonDemo>

export default meta
type Story = StoryObj<typeof meta>

export const ButtonMenu: Story = {
  name: 'Button with menu',
  args: { mode: 'button' },
}

export const NativeSelect: Story = {
  name: 'Native select wiring',
  args: { mode: 'select' },
}

export const Expanded: Story = {
  args: { mode: 'button', expanded: true },
}
