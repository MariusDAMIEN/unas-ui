import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from 'primevue/button'
import ButtonIconDemo from '../demos/ButtonIconDemo.vue'

const meta = {
  title: 'PrimeVue/Button',
  args: {
    label: 'Confirm',
    severity: undefined,
    rounded: false,
    text: false,
    outlined: false,
    size: undefined,
    disabled: false,
    loading: false,
  },
  argTypes: {
    label: { control: 'text', description: 'Text displayed in the button.' },
    severity: {
      control: 'inline-radio',
      options: [undefined, 'secondary', 'warn'],
      description: 'Semantic severity dressed by the UnasSoftGlass preset.',
    },
    rounded: { control: 'boolean', description: 'Pill-shaped button.' },
    text: { control: 'boolean', description: 'Text-only button without a surface.' },
    outlined: { control: 'boolean', description: 'Outlined variant.' },
    size: {
      control: 'inline-radio',
      options: [undefined, 'small', 'large'],
      description: 'Button size.',
    },
    disabled: { control: 'boolean', description: 'Disables interaction.' },
    loading: {
      control: 'boolean',
      description: 'Shows a loading spinner and disables interaction.',
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue Button dressed by the UnasSoftGlass preset. Primary actions use the graphite ink surface; secondary actions use translucent glass; warning actions use the sand palette.',
      },
    },
  },
  render: (args) => () => h(Button, args),
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = {
  args: { label: 'Save draft', severity: 'secondary' },
}

export const Warn: Story = {
  args: { label: 'Archive workspace', severity: 'warn' },
}

export const Text: Story = {
  args: { label: 'Cancel', severity: 'secondary', text: true },
}

export const Rounded: Story = {
  args: { label: 'Continue', rounded: true },
}

export const Small: Story = {
  args: { label: 'Small action', severity: 'secondary', rounded: true, size: 'small' },
}

export const Disabled: Story = {
  args: { label: 'Disabled', disabled: true },
}

export const Loading: Story = {
  args: { label: 'Publishing…', severity: 'secondary', loading: true },
}

export const WithIcon: Story = {
  name: 'With icon',
  render: () => () => h(ButtonIconDemo),
}
