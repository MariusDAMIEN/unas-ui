import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgStepper, type StepperItem } from '@unas-ui/core'
import StepperDemo from '../demos/StepperDemo.vue'

const basicItems: StepperItem[] = [
  { id: 'account', label: 'Account', description: 'Create your workspace login' },
  { id: 'profile', label: 'Profile', description: 'Name, avatar and preferences' },
  { id: 'billing', label: 'Billing', description: 'Plan and payment method' },
  { id: 'review', label: 'Review', description: 'Confirm the details' },
]

const meta = {
  title: 'Components/SgStepper',
  component: SgStepper,
  args: {
    items: basicItems,
    modelValue: 'profile',
    orientation: 'horizontal',
    clickable: false,
    ariaLabel: undefined,
  },
  argTypes: {
    items: { control: 'object', description: 'Ordered steps with label, description and states.' },
    modelValue: {
      control: 'text',
      description: 'Id of the current step (`v-model`).',
    },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Layout orientation; narrow viewports below 640 px stack vertically.',
      table: { defaultValue: { summary: 'horizontal' } },
    },
    clickable: {
      control: 'boolean',
      description:
        'Makes non-disabled steps activatable buttons with roving tabindex and arrow-key navigation.',
      table: { defaultValue: { summary: 'false' } },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name of the navigation landmark; defaults to the localized label.',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Accessible multi-step progress indicator for wizards, checkout flows and onboarding. Renders a labelled navigation landmark with an ordered list, derived completed / current / upcoming states, error and disabled marks, optional flags, and an opt-in clickable mode with roving tabindex and wrapping arrow-key navigation.',
      },
    },
  },
  render: (args) => () => h(StepperDemo, args),
} satisfies Meta<typeof SgStepper>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: 'Default / Horizontal',
  args: { modelValue: 'profile' },
}

export const Vertical: Story = {
  args: { orientation: 'vertical', modelValue: 'billing' },
}

export const Clickable: Story = {
  name: 'Clickable (activation)',
  args: { clickable: true, modelValue: 'profile' },
}

export const WithError: Story = {
  name: 'With error',
  args: {
    modelValue: 'billing',
    items: basicItems.map((item) => (item.id === 'billing' ? { ...item, error: true } : item)),
  },
}

export const DisabledStep: Story = {
  name: 'Disabled step',
  args: {
    clickable: true,
    modelValue: 'profile',
    items: basicItems.map((item) => (item.id === 'billing' ? { ...item, disabled: true } : item)),
  },
}

export const OptionalSteps: Story = {
  name: 'Optional steps',
  args: {
    modelValue: 'profile',
    items: basicItems.map((item) => (item.id === 'profile' ? { ...item, optional: true } : item)),
  },
}

export const LongLabels: Story = {
  name: 'Long labels / many steps',
  args: {
    clickable: true,
    modelValue: 'delivery',
    items: [
      { id: 'cart', label: 'Shopping cart and order summary' },
      {
        id: 'delivery',
        label: 'Delivery address, contact details and preferred time slot',
        description: 'We use these details only to coordinate the delivery.',
      },
      { id: 'payment', label: 'Payment method and billing address', optional: true },
      { id: 'review', label: 'Review every item in the order before confirming' },
      { id: 'confirm', label: 'Confirm and place the order' },
      { id: 'followup', label: 'Delivery tracking and notifications' },
    ],
  },
}
