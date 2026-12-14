import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgAppFrame } from '@unas-ui/core'
import AppFrameDemo from '../demos/AppFrameDemo.vue'

const meta = {
  title: 'Components/SgAppFrame',
  component: SgAppFrame,
  argTypes: {
    contentId: {
      control: 'text',
      description: 'Id of the main content region targeted by the skip link and focus management.',
      table: { defaultValue: { summary: 'content' } },
    },
    navLabel: {
      control: 'text',
      description: 'Accessible name of the navigation dialog when the mobile drawer is open.',
    },
    toggleLabel: {
      control: 'text',
      description: 'Accessible name of the drawer opener button on narrow viewports.',
    },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Application shell with a floating side navigation, a sticky top bar and a main content region. Below 1000 px the navigation becomes an accessible modal drawer: focus moves into it, Tab cycles inside, Escape closes it and focus returns to the opener.',
      },
    },
  },
  render: (args) => () => h(AppFrameDemo, args),
} satisfies Meta<typeof SgAppFrame>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { contentId: 'content' },
}

export const CustomLabels: Story = {
  args: {
    contentId: 'main-region',
    navLabel: 'Workspace navigation',
    toggleLabel: 'Show workspace navigation',
  },
}
