import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from 'primevue/button'
import { SgAlert } from '@unas-ui/core'

const meta = {
  title: 'Components/SgAlert',
  component: SgAlert,
  args: {
    tone: 'info',
    title: 'Workspace synced',
    dismissible: false,
    live: false,
  },
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['info', 'success', 'warning', 'danger'],
      description: 'Semantic tone of the message.',
      table: { defaultValue: { summary: 'info' } },
    },
    title: { control: 'text', description: 'Optional alert heading.' },
    dismissible: {
      control: 'boolean',
      description: 'Shows a dismiss button and emits `dismiss`.',
      table: { defaultValue: { summary: 'false' } },
    },
    live: {
      control: 'boolean',
      description:
        'Announces the alert when inserted: role="alert" for danger and warning, role="status" otherwise. Static alerts use role="note".',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Inline feedback for info, success, warning and danger messages. The tone is expressed by an icon and a border as well as colour, and the text stays high contrast in both themes.',
      },
    },
  },
  render: (args) => () =>
    h(SgAlert, args, { default: () => 'All workspace changes have been saved.' }),
} satisfies Meta<typeof SgAlert>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {}

export const Success: Story = {
  args: { tone: 'success', title: 'Project published' },
  render: (args) => () =>
    h(SgAlert, args, {
      default: () => 'The latest version is available to everyone in the workspace.',
    }),
}

export const Warning: Story = {
  args: { tone: 'warning', title: 'Unsaved changes' },
  render: (args) => () =>
    h(SgAlert, args, {
      default: () => 'Leaving this page will discard your edits to the workspace settings.',
    }),
}

export const Danger: Story = {
  args: { tone: 'danger', title: 'Export failed' },
  render: (args) => () =>
    h(SgAlert, args, {
      default: () => 'The file could not be generated. Check the connection and try again.',
      actions: () =>
        h(Button, { label: 'Retry', severity: 'secondary', size: 'small', rounded: true }),
    }),
}

export const Dismissible: Story = {
  args: { tone: 'success', title: 'Invitation sent', dismissible: true },
  render: (args) => () =>
    h(SgAlert, args, { default: () => 'The new member will receive an email shortly.' }),
}

export const NoTitle: Story = {
  name: 'Without title',
  args: { tone: 'info', title: undefined },
  render: (args) => () =>
    h(SgAlert, args, { default: () => 'Two approvals are waiting for your review.' }),
}
