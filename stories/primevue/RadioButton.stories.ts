import { defineComponent, h, ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RadioButton from 'primevue/radiobutton'

const RadioGroup = defineComponent({
  props: { disabled: Boolean, invalid: Boolean },
  setup(props) {
    const value = ref('weekly')
    const options = ['daily', 'weekly', 'monthly']
    return () =>
      h(
        'div',
        { style: 'display:flex;flex-direction:column;gap:10px' },
        options.map((option) =>
          h('label', { key: option, style: 'display:inline-flex;align-items:center;gap:8px' }, [
            h(RadioButton, {
              modelValue: value.value,
              'onUpdate:modelValue': (next: string) => (value.value = next),
              value: option,
              inputId: `radio-${option}`,
              name: 'frequency',
              disabled: props.disabled,
              invalid: props.invalid,
            }),
            option[0]!.toUpperCase() + option.slice(1),
          ]),
        ),
      )
  },
})

const meta = {
  title: 'PrimeVue/RadioButton',
  args: { disabled: false, invalid: false },
  argTypes: {
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue RadioButton dressed by the preset: field border contrast, ink checked state and tokenized focus ring.',
      },
    },
  },
  render: (args) => () => h(RadioGroup, args),
} satisfies Meta<typeof RadioButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Disabled: Story = { args: { disabled: true } }
export const Invalid: Story = { args: { invalid: true } }
