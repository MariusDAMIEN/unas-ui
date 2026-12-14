import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import FileUpload from 'primevue/fileupload'

const meta = {
  title: 'PrimeVue/FileUpload',
  args: { chooseLabel: 'Choose file', auto: false, multiple: false, disabled: false },
  argTypes: {
    auto: { control: 'boolean' },
    multiple: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue FileUpload in basic mode, styled with well surface, hairline borders and token spacing. Upload logic stays in the application.',
      },
    },
  },
  render: (args) => () => h(FileUpload, args),
} satisfies Meta<typeof FileUpload>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Multiple: Story = { args: { multiple: true, chooseLabel: 'Choose files' } }
