import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import FieldNativeDemo from '../demos/FieldNativeDemo.vue'
import FieldCompositeDemo from '../demos/FieldCompositeDemo.vue'
import FieldValidationDemo from '../demos/FieldValidationDemo.vue'

const meta = {
  title: 'Components/SgField',
  component: FieldNativeDemo,
  args: {
    label: 'Workspace name',
    hint: '',
    error: '',
    required: false,
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Label text bound to the control.',
    },
    hint: {
      control: 'text',
      description: 'Optional helper text linked with aria-describedby.',
    },
    error: {
      control: 'text',
      description: 'Optional error message; also sets the invalid state and aria-invalid.',
    },
    required: {
      control: 'boolean',
      description: 'Marks the field required with a visible asterisk and hidden spoken label.',
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Labelled field that binds a label, hint and error message to the native or composite control rendered in its default slot. Native controls receive an id; composite controls receive a label id and are named with aria-labelledby.',
      },
    },
  },
  render: (args) => () => h(FieldNativeDemo, args),
} satisfies Meta<typeof FieldNativeDemo>

export default meta
type Story = StoryObj<typeof meta>

export const NativeInput: Story = {
  name: 'Native input',
  args: { label: 'Workspace name', placeholder: 'Enter a name' },
}

export const WithHint: Story = {
  args: {
    label: 'Workspace name',
    hint: 'Shown in the sidebar and page title.',
    placeholder: 'Enter a name',
  },
}

export const Required: Story = {
  args: {
    label: 'Workspace name',
    required: true,
    placeholder: 'Enter a name',
  },
}

export const WithError: Story = {
  args: {
    label: 'Workspace name',
    hint: 'Shown in the sidebar.',
    error: 'A name is required.',
    required: true,
  },
}

export const CompositeSelect: Story = {
  name: 'Composite select',
  args: { label: 'Domain', hint: 'Filters the workspace list.' },
  render: (args) => () => h(FieldCompositeDemo, args),
}

export const InteractiveValidation: Story = {
  name: 'Interactive validation',
  args: { label: 'Entry title', required: true },
  render: () => () => h(FieldValidationDemo),
}
