import { h, ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgChatMessage, SgPromptInput, SgTokenUsage, SgToolCall } from '@unas-ui/core/ai'
import AiWorkspace from '../demos/AiWorkspace.vue'

const meta = {
  title: 'AI/Command Center',
  component: AiWorkspace,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Unas AI (`@unas-ui/core/ai`) — provider-agnostic components for conversational and agentic products: SgChatContainer (log region that respects the reader’s scroll position), SgChatMessage (aria-busy while streaming), SgPromptInput (IME-safe Enter to send, stop control), SgToolCall (disclosure with announced status) and SgTokenUsage (segmented meter). The assistant in this demo is simulated.',
      },
    },
  },
  render: () => () => h('div', { style: 'padding:16px' }, [h(AiWorkspace)]),
} satisfies Meta<typeof AiWorkspace>

export default meta
type Story = StoryObj<typeof meta>

export const Workspace: Story = {}

export const Messages: Story = {
  render: () => () =>
    h('div', { style: 'display:grid;gap:20px;max-width:720px;padding:24px' }, [
      h(SgChatMessage, { role: 'user', time: '10:02' }, () => 'Summarise yesterday’s incidents.'),
      h(
        SgChatMessage,
        { role: 'assistant', time: '10:02' },
        () => 'Two incidents: a 4-minute checkout degradation and a delayed nightly export.',
      ),
      h(SgChatMessage, { role: 'assistant', streaming: true }, () => 'Drafting the post-mortem'),
      h(
        SgChatMessage,
        { role: 'assistant', error: 'The model did not respond. Try again.' },
        () => '',
      ),
    ]),
}

export const ToolCalls: Story = {
  name: 'Tool calls',
  render: () => () =>
    h('div', { style: 'display:grid;gap:10px;max-width:560px;padding:24px' }, [
      h(SgToolCall, {
        name: 'logs.search',
        status: 'running',
        args: { q: 'status:500', since: '1h' },
      }),
      h(
        SgToolCall,
        {
          name: 'metrics.query',
          status: 'success',
          duration: 412,
          defaultOpen: true,
          args: { metric: 'p95' },
        },
        () => 'p95 = 640 ms',
      ),
      h(
        SgToolCall,
        { name: 'deploy.rollback', status: 'error', duration: 2300 },
        () => 'Permission denied',
      ),
    ]),
}

export const PromptInput: Story = {
  name: 'Prompt input',
  render: () => ({
    setup() {
      const value = ref('')
      const busy = ref(false)
      return () =>
        h('div', { style: 'max-width:640px;padding:24px' }, [
          h(SgPromptInput, {
            modelValue: value.value,
            'onUpdate:modelValue': (v: string) => (value.value = v),
            busy: busy.value,
            maxLength: 500,
            onSubmit: () => {
              busy.value = true
              setTimeout(() => (busy.value = false), 1500)
            },
            onStop: () => (busy.value = false),
          }),
        ])
    },
  }),
}

export const TokenUsage: Story = {
  name: 'Token usage',
  render: () => () =>
    h('div', { style: 'display:grid;gap:24px;max-width:420px;padding:24px' }, [
      h(SgTokenUsage, {
        limit: 200000,
        segments: [
          { label: 'Cached', value: 41000 },
          { label: 'Input', value: 18200 },
          { label: 'Output', value: 6400 },
        ],
      }),
      h(SgTokenUsage, {
        label: 'Monthly budget',
        unit: 'credits',
        limit: 1000,
        segments: [{ label: 'Used', value: 940 }],
      }),
    ]),
}
