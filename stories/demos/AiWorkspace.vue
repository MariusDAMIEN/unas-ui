<script setup lang="ts">
// AI Command Center demo built only from public Unas UI components. The assistant reply is SIMULATED with a timer
// (no model is called) to demonstrate streaming, tool calls and the token budget.
import { onBeforeUnmount, ref } from 'vue'
import { SgCard, SgReveal, SgStat } from '@unas-ui/core'
import {
  SgChatContainer,
  SgChatMessage,
  SgPromptInput,
  SgTokenUsage,
  SgToolCall,
} from '@unas-ui/core/ai'
import { SgSparkline } from '@unas-ui/core/charts'
import { SgAurora } from '@unas-ui/core/effects'
import type { ChatRole, ToolCallStatus } from '@unas-ui/core/ai'

interface Message {
  id: number
  role: ChatRole
  text: string
  time: string
  streaming?: boolean
  tool?: { name: string; status: ToolCallStatus; args: unknown; duration?: number; result?: string }
}

let nextId = 4
const prompt = ref('')
const busy = ref(false)
const tokens = ref({ input: 18200, output: 6400, cached: 41000 })
const messages = ref<Message[]>([
  {
    id: 1,
    role: 'user',
    text: 'Why did p95 latency on the checkout service jump this morning?',
    time: '09:12',
  },
  {
    id: 2,
    role: 'assistant',
    text: '',
    time: '09:12',
    tool: {
      name: 'metrics.query',
      status: 'success',
      args: { service: 'checkout', metric: 'latency_p95', window: '6h' },
      duration: 412,
      result: 'p95 rose from 180 ms to 640 ms at 07:40, aligned with deploy #4821.',
    },
  },
  {
    id: 3,
    role: 'assistant',
    text: 'Latency rose at 07:40, right after deploy #4821, which added a synchronous fraud check. Rolling the check behind the async queue should restore p95 to ~190 ms.',
    time: '09:13',
  },
])

const timers: ReturnType<typeof setTimeout>[] = []
onBeforeUnmount(() => timers.forEach(clearTimeout))

const REPLY =
  'Here is a plan: (1) move the fraud check to the async queue, (2) add a 300 ms budget alert on checkout p95, (3) replay this morning’s traffic in staging to confirm. I can open the change request when you are ready.'

function submit(text: string) {
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  messages.value.push({ id: nextId++, role: 'user', text, time: now })
  prompt.value = ''
  busy.value = true
  const tool: Message = {
    id: nextId++,
    role: 'assistant',
    text: '',
    time: now,
    tool: { name: 'runbook.search', status: 'running', args: { query: text.slice(0, 60) } },
  }
  messages.value.push(tool)
  timers.push(
    setTimeout(() => {
      const target = messages.value.find((m) => m.id === tool.id)
      if (target?.tool) {
        target.tool.status = 'success'
        target.tool.duration = 640
        target.tool.result = '3 matching runbooks found.'
      }
      stream(now)
    }, 900),
  )
}

function stream(time: string) {
  const reply: Message = { id: nextId++, role: 'assistant', text: '', time, streaming: true }
  messages.value.push(reply)
  const words = REPLY.split(' ')
  let i = 0
  const tick = () => {
    const target = messages.value.find((m) => m.id === reply.id)
    if (!target || !busy.value) return
    target.text += (i ? ' ' : '') + words[i++]
    tokens.value.output += 3
    if (i < words.length) timers.push(setTimeout(tick, 45))
    else {
      target.streaming = false
      busy.value = false
    }
  }
  tick()
}

function stop() {
  busy.value = false
  const last = messages.value[messages.value.length - 1]
  if (last) last.streaming = false
}
</script>

<template>
  <div class="workspace">
    <SgAurora :intensity="0.55" />
    <aside class="side">
      <SgReveal stagger class="side-stack">
        <SgCard
          material="soft"
          title="Agent"
          eyebrow="Ops copilot"
          description="Read-only access to metrics, logs and runbooks."
        >
          <SgTokenUsage
            :limit="200000"
            :segments="[
              { label: 'Cached', value: tokens.cached },
              { label: 'Input', value: tokens.input },
              { label: 'Output', value: tokens.output },
            ]"
          />
        </SgCard>
        <SgCard material="soft" title="Checkout p95" eyebrow="Last 6 h">
          <SgStat
            label="Now"
            value="640"
            unit="ms"
            delta="+460 ms"
            delta-tone="negative"
            trend="up"
          />
          <SgSparkline
            label="Checkout p95, last 6 hours"
            :values="[180, 176, 190, 185, 610, 640, 652, 640]"
            color="var(--chart-6)"
            :width="220"
          />
        </SgCard>
      </SgReveal>
      <p class="note">Assistant replies are simulated in this demo — no model is called.</p>
    </aside>
    <main class="chat sg-mat sg-mat--soft sg-depth-3">
      <SgChatContainer label="Conversation with the ops copilot">
        <template v-for="m in messages" :key="m.id">
          <SgToolCall
            v-if="m.tool"
            :name="m.tool.name"
            :status="m.tool.status"
            :args="m.tool.args"
            :duration="m.tool.duration"
          >
            <template v-if="m.tool.result">{{ m.tool.result }}</template>
          </SgToolCall>
          <SgChatMessage v-else :role="m.role" :time="m.time" :streaming="m.streaming">
            {{ m.text }}
          </SgChatMessage>
        </template>
        <template #composer>
          <SgPromptInput
            v-model="prompt"
            :busy="busy"
            :max-length="2000"
            @submit="submit"
            @stop="stop"
          />
        </template>
      </SgChatContainer>
    </main>
  </div>
</template>

<style scoped>
.workspace {
  position: relative;
  display: grid;
  grid-template-columns: minmax(240px, 300px) minmax(0, 1fr);
  gap: 20px;
  height: 720px;
  padding: 20px;
  overflow: hidden;
  border-radius: var(--r-xl);
  background: var(--ground);
  isolation: isolate;
}

.side {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  overflow-y: auto;
}

.side-stack {
  display: grid;
  gap: 16px;
}

.note {
  margin: 0;
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.chat {
  position: relative;
  min-height: 0;
  border-radius: var(--r-xl);
  overflow: hidden;
}

@media (max-width: 760px) {
  .workspace {
    grid-template-columns: 1fr;
    height: auto;
  }
  .chat {
    height: 640px;
  }
}
</style>
