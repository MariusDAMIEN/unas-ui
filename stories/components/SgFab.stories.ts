import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { SgFab } from '@unas-ui/core'
import { Send, Save } from 'lucide-vue-next'

const meta = {
  title: 'Components/SgFab',
  component: SgFab,
  args: {
    label: 'Créer un projet',
    position: 'bottom-right',
    disabled: false,
    loading: false,
  },
  argTypes: {
    position: {
      control: 'inline-radio',
      options: ['bottom-right', 'bottom-left', 'top-right', 'top-left'],
      description: 'Screen corner where the button floats.',
    },
    label: { control: 'text', description: 'Accessible name of the action.' },
    disabled: { control: 'boolean', description: 'Disabled state: inert, cannot be clicked.' },
    loading: {
      control: 'boolean',
      description: 'Loading state: spinner, disabled, ignores clicks.',
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Floating action button for the primary action of a screen. Dressed with Soft Glass tokens: ' +
          '`--ink`/`--on-ink` colours, `--elevation-floating` shadow, focus ring and density-aware size ' +
          '(`compact`/`standard`/`comfortable` from the runtime). A real `<button>` gives Space/Enter ' +
          'activation, visible `focus-visible` and natural tab order. `label` is the accessible name; the ' +
          'icon is visual only (default `Plus`, overridable through the `#icon` slot).',
      },
    },
  },
  render: (args) => () => h(SgFab, args),
} satisfies Meta<typeof SgFab>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TopLeft: Story = {
  args: { position: 'top-left', label: 'Partager' },
}

export const TopRight: Story = {
  args: { position: 'top-right', label: 'Enregistrer' },
}

export const BottomLeft: Story = {
  args: { position: 'bottom-left', label: 'Nouveau' },
}

export const Loading: Story = {
  args: { label: 'Enregistrement…', loading: true },
}

export const Disabled: Story = {
  args: { label: 'Indisponible', disabled: true },
}

export const CustomIcon: Story = {
  render: () => () =>
    h(
      SgFab,
      { label: 'Envoyer', position: 'bottom-left' },
      {
        icon: () => h(Send, { size: 18, 'stroke-width': 1.8 }),
      },
    ),
}

export const WithSaveIcon: Story = {
  render: () => () =>
    h(
      SgFab,
      { label: 'Sauvegarder' },
      {
        icon: () => h(Save, { size: 18, 'stroke-width': 1.8 }),
      },
    ),
}
