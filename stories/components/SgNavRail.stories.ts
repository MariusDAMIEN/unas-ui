import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import NavRailDemo from '../demos/NavRailDemo.vue'

const meta = {
  title: 'Components/SgNavRail',
  component: NavRailDemo,
  args: {
    brandLabel: 'WORKSPACE',
    label: 'Main navigation',
    inline: true,
    collapsed: false,
    showSlots: false,
    initialActive: 'overview',
  },
  argTypes: {
    brandLabel: {
      control: 'text',
      description: 'Label passed to the default brand slot.',
      table: { defaultValue: { summary: 'UNAS' } },
    },
    label: {
      control: 'text',
      description: 'Accessible name of the navigation landmark.',
    },
    inline: {
      control: 'boolean',
      description: 'Places the rail in the flow for demos instead of sticky positioning.',
    },
    collapsed: {
      control: 'boolean',
      description: 'Icon-only rail above 1000 px; labels stay available to assistive technology.',
    },
    showSlots: {
      control: 'boolean',
      description: 'Demonstrates the brand, before and footer slots.',
    },
    initialActive: {
      control: 'select',
      options: ['overview', 'projects', 'documents', 'finance', 'team', 'activity'],
      description: 'Story helper for choosing the initially active entry.',
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Floating glass side navigation with a sliding active pill, group labels, pending counters, informative totals, locked entries, optional brand, before and footer slots, and an icon-only collapsed mode.',
      },
    },
  },
  render: (args) => () => h(NavRailDemo, args),
} satisfies Meta<typeof NavRailDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Inline: Story = {
  args: { inline: true },
}

export const WithSlots: Story = {
  args: { inline: true, showSlots: true },
}

export const ProjectsActive: Story = {
  args: { inline: true, initialActive: 'projects' },
}

export const Collapsed: Story = {
  args: { inline: true, collapsed: true },
}
