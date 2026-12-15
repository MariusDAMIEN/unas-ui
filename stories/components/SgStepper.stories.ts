import { defineComponent, h, ref, watch, type PropType } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgStepper, type StepperItem, type StepperOrientation } from '@unas-ui/core'

const wizardItems: StepperItem[] = [
  { id: 'account', label: 'Account', description: 'Email and password' },
  { id: 'profile', label: 'Profile', description: 'Name and preferences' },
  { id: 'review', label: 'Review', description: 'Check your details' },
  { id: 'done', label: 'Done', description: 'Confirmation' },
]

const errorItems: StepperItem[] = [
  { id: 'account', label: 'Account', description: 'Workspace details' },
  {
    id: 'payment',
    label: 'Payment',
    description: 'Card declined — update your payment method',
    error: true,
  },
  { id: 'review', label: 'Review' },
  { id: 'activate', label: 'Activate' },
]

const disabledItems: StepperItem[] = [
  { id: 'account', label: 'Account' },
  { id: 'billing', label: 'Billing', description: 'Requires the owner role', disabled: true },
  { id: 'review', label: 'Review' },
  { id: 'activate', label: 'Activate' },
]

const optionalItems: StepperItem[] = [
  { id: 'account', label: 'Account' },
  {
    id: 'team',
    label: 'Invite team',
    description: 'Add teammates now or later',
    optional: true,
  },
  { id: 'review', label: 'Review' },
]

const longItems: StepperItem[] = [
  {
    id: 'plan',
    label: 'Choose a subscription plan that fits your team',
    description: 'Monthly or yearly billing',
  },
  {
    id: 'organisation',
    label: 'Verify your organisation details and billing address',
    description: 'Legal name, VAT number and address',
  },
  {
    id: 'access',
    label: 'Configure access permissions for your workspace',
    description: 'Roles, invitations and single sign-on',
  },
  {
    id: 'import',
    label: 'Import existing data from another provider',
    description: 'Projects, members and files',
    optional: true,
  },
  {
    id: 'review',
    label: 'Review and confirm your subscription',
    description: 'Check every detail before activation',
  },
  {
    id: 'activate',
    label: 'Confirm and activate',
    description: 'You will receive a receipt by email',
  },
]

const StepperDemo = defineComponent({
  name: 'StepperDemo',
  props: {
    items: { type: Array as PropType<StepperItem[]>, required: true },
    modelValue: { type: String, required: true },
    orientation: { type: String as PropType<StepperOrientation>, default: 'horizontal' },
    clickable: { type: Boolean, default: false },
    ariaLabel: { type: String, default: undefined },
  },
  setup(props) {
    const current = ref(props.modelValue)
    const lastSelected = ref<StepperItem | null>(null)

    watch(
      () => props.modelValue,
      (value) => {
        current.value = value
      },
    )

    return () => {
      const stepper = h(SgStepper, {
        items: props.items,
        modelValue: current.value,
        orientation: props.orientation,
        clickable: props.clickable,
        ariaLabel: props.ariaLabel,
        'onUpdate:modelValue': (id: string) => {
          current.value = id
        },
        onSelect: (item: StepperItem) => {
          lastSelected.value = item
        },
      })
      if (!props.clickable) return stepper
      const active = props.items.find((item) => item.id === current.value)
      const status = active
        ? `Current step: ${active.label} (${current.value})`
        : `Current step: ${current.value}`
      return h('div', null, [
        stepper,
        h(
          'p',
          {
            class: 'sg-meta',
            role: 'status',
            style: { marginTop: 'var(--s4)' },
          },
          lastSelected.value
            ? `${status} · Last select event: ${lastSelected.value.id}`
            : `${status} · Select a step or use the arrow keys`,
        ),
      ])
    }
  },
})

const meta = {
  title: 'Components/SgStepper',
  component: StepperDemo,
  args: {
    items: wizardItems,
    modelValue: 'profile',
    orientation: 'horizontal',
    clickable: false,
    ariaLabel: undefined,
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Ordered steps with id, label, optional description and state flags.',
    },
    modelValue: {
      control: 'text',
      description: 'Id of the current step (`v-model`).',
      table: { defaultValue: { summary: '— (required)' } },
    },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Layout direction; horizontal stacks vertically below 640 px.',
      table: { defaultValue: { summary: 'horizontal' } },
    },
    clickable: {
      control: 'boolean',
      description: 'Renders steps as buttons with roving tabindex and keyboard navigation.',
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
          'Accessible multi-step progress indicator. Completed, current and upcoming states are derived from `modelValue`; `error`, `optional` and `disabled` flags refine each step. Every state pairs a non-colour cue (check or alert mark, order number) with accessible text, and clickable mode adds roving tabindex with arrow / Home / End navigation that skips disabled steps.',
      },
    },
  },
  render: (args) => () => h(StepperDemo, args),
} satisfies Meta<typeof StepperDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: 'Default / Horizontal',
}

export const Vertical: Story = {
  args: { orientation: 'vertical', modelValue: 'review' },
}

export const Clickable: Story = {
  name: 'Clickable (activation)',
  args: { clickable: true, modelValue: 'account' },
}

export const WithError: Story = {
  name: 'With error',
  args: { items: errorItems, modelValue: 'payment' },
}

export const DisabledStep: Story = {
  name: 'Disabled step',
  args: { items: disabledItems, clickable: true, modelValue: 'account' },
}

export const OptionalSteps: Story = {
  name: 'Optional steps',
  args: { items: optionalItems, modelValue: 'team' },
}

export const LongLabels: Story = {
  name: 'Long labels / many steps',
  args: { items: longItems, modelValue: 'access' },
}
