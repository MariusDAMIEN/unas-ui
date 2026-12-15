import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgCodeBlock } from '@unas-ui/core'
import type { CodeBlockProps } from '@unas-ui/core'

const SHORT_CODE = `const greeting = 'hello'
console.log(greeting)`

const LONG_LINE = `const configuration = { endpoint: 'https://api.example.com/v2/projects/unas-ui', timeout: 5000, retries: 3, mode: 'safe' }`

const LONG_CODE = [
  'export interface Project {',
  '  id: string',
  '  name: string',
  '  members: Member[]',
  '}',
  '',
  'export function activeMembers(project: Project): Member[] {',
  '  return project.members.filter((member) => member.active)',
  '}',
  '',
  LONG_LINE,
  '',
  ...Array.from({ length: 14 }, (_, index) => `// step ${index + 1}: keep the pipeline readable`),
].join('\n')

const meta = {
  title: 'Components/SgCodeBlock',
  component: SgCodeBlock,
  args: {
    code: SHORT_CODE,
    language: 'typescript',
    filename: undefined,
    lineNumbers: true,
    copyable: true,
    wrap: false,
    maxHeight: undefined,
    ariaLabel: undefined,
  },
  argTypes: {
    code: {
      control: 'text',
      description: 'Raw code rendered in the block and copied as-is, without line numbers.',
    },
    language: {
      control: 'text',
      description: 'Language name shown as a badge in the header.',
    },
    filename: {
      control: 'text',
      description: 'File name shown before the language badge.',
    },
    lineNumbers: {
      control: 'boolean',
      description: 'Display decorative line numbers, hidden from assistive technologies.',
      table: { defaultValue: { summary: 'true' } },
    },
    copyable: {
      control: 'boolean',
      description: 'Show the accessible copy button in the header.',
      table: { defaultValue: { summary: 'true' } },
    },
    wrap: {
      control: 'boolean',
      description: 'Wrap long lines instead of scrolling horizontally.',
      table: { defaultValue: { summary: 'false' } },
    },
    maxHeight: {
      control: 'text',
      description: 'Maximum height of the scrollable code area (any CSS length, e.g. `12rem`).',
    },
    ariaLabel: {
      control: 'text',
      description:
        'Accessible name of the scrollable code region; defaults to the `codeBlock` label.',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Accessible code block with semantic `<pre><code>`, decorative line numbers hidden from screen readers, an accessible copy button with a polite status live region, a keyboard-focusable scroll region and an LTR code surface inside RTL layouts. Styled with Soft Glass tokens only.',
      },
    },
  },
  render: (args) => () => h(SgCodeBlock, args),
} satisfies Meta<typeof SgCodeBlock>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithFilename: Story = {
  name: 'With filename and language',
  args: { filename: 'greeting.ts', language: 'typescript' },
}

export const NoLineNumbers: Story = {
  name: 'Without line numbers',
  args: { lineNumbers: false, filename: 'greeting.ts' },
}

export const CopyDisabled: Story = {
  name: 'Copy disabled',
  args: { copyable: false, filename: 'greeting.ts' },
}

export const Wrap: Story = {
  name: 'Wrap long lines',
  args: { code: LONG_LINE, wrap: true, filename: 'config.ts', language: 'typescript' },
}

export const LongCode: Story = {
  name: 'Long code (horizontal scroll)',
  args: { code: LONG_CODE, filename: 'project.ts', language: 'typescript' },
}

export const MaxHeight: Story = {
  name: 'Max height (vertical scroll)',
  args: { code: LONG_CODE, maxHeight: '12rem', filename: 'project.ts', language: 'typescript' },
}

export const Rtl: Story = {
  name: 'RTL',
  render: () => () =>
    h('div', { dir: 'rtl', lang: 'ar' }, [
      h(SgCodeBlock, {
        code: SHORT_CODE,
        filename: 'مثال.ts',
        language: 'typescript',
        ariaLabel: 'مثال على الكود',
      } satisfies CodeBlockProps),
    ]),
}

export const DarkTheme: Story = {
  name: 'Dark theme',
  args: { filename: 'greeting.ts', language: 'typescript' },
  globals: { theme: 'dark' },
}
