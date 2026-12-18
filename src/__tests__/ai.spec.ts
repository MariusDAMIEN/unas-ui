// Unas AI components, SgDock, SgBentoGrid and the SgStat trend fix.
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SgBentoGrid from '../components/SgBentoGrid.vue'
import SgBentoItem from '../components/SgBentoItem.vue'
import SgChatContainer from '../components/SgChatContainer.vue'
import SgChatMessage from '../components/SgChatMessage.vue'
import SgDock from '../components/SgDock.vue'
import SgPromptInput from '../components/SgPromptInput.vue'
import SgStat from '../components/SgStat.vue'
import SgTokenUsage from '../components/SgTokenUsage.vue'
import SgToolCall from '../components/SgToolCall.vue'
import * as ai from '../ai'

afterEach(() => vi.unstubAllGlobals())

describe('ai entry', () => {
  it('exports the AI components', () => {
    expect(Object.keys(ai).sort()).toEqual(
      ['SgChatContainer', 'SgChatMessage', 'SgPromptInput', 'SgTokenUsage', 'SgToolCall'].sort(),
    )
  })
})

describe('SgChatMessage', () => {
  it('is an article named by its author and time, busy while streaming', () => {
    const wrapper = mount(SgChatMessage, {
      props: { role: 'assistant', time: '09:13', streaming: true },
      slots: { default: 'Hello' },
    })
    expect(wrapper.element.tagName).toBe('ARTICLE')
    expect(wrapper.attributes('aria-label')).toBe('Assistant, 09:13')
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.caret').attributes('aria-hidden')).toBe('true')
  })

  it('localises role labels and announces errors', () => {
    const wrapper = mount(SgChatMessage, {
      props: { role: 'user', roleLabels: { user: 'Vous' }, error: 'Échec' },
    })
    expect(wrapper.attributes('aria-label')).toBe('Vous')
    expect(wrapper.get('[role="alert"]').text()).toBe('Échec')
  })
})

describe('SgChatContainer', () => {
  it('exposes a labelled, focusable log region and releases observers on unmount', () => {
    const disconnect = vi.fn()
    vi.stubGlobal(
      'MutationObserver',
      class {
        observe() {}
        disconnect = disconnect
      },
    )
    const wrapper = mount(SgChatContainer, {
      props: { label: 'Chat' },
      slots: { default: () => h('p', 'hi') },
    })
    const log = wrapper.get('[role="log"]')
    expect(log.attributes('aria-label')).toBe('Chat')
    expect(log.attributes('tabindex')).toBe('0')
    wrapper.unmount()
    expect(disconnect).toHaveBeenCalled()
  })
})

describe('SgPromptInput', () => {
  it('submits trimmed text on Enter but not on Shift+Enter or during IME composition', async () => {
    const wrapper = mount(SgPromptInput, { props: { modelValue: '  deploy status  ' } })
    const field = wrapper.get('textarea')
    await field.trigger('keydown', { key: 'Enter', shiftKey: true })
    await field.trigger('keydown', { key: 'Enter', isComposing: true })
    expect(wrapper.emitted('submit')).toBeUndefined()
    await field.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('submit')?.[0]).toEqual(['deploy status'])
  })

  it('labels the field, refuses empty or over-limit text and becomes a stop button while busy', async () => {
    const wrapper = mount(SgPromptInput, { props: { modelValue: 'abcdef', maxLength: 3 } })
    const id = wrapper.get('textarea').attributes('id')
    expect(wrapper.get(`label[for="${id}"]`).text()).toBe('Message')
    expect(wrapper.get('textarea').attributes('aria-invalid')).toBe('true')
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeDefined()
    await wrapper.setProps({ busy: true, modelValue: 'ok' })
    const stop = wrapper.get('button[aria-label="Stop generating"]')
    await stop.trigger('click')
    expect(wrapper.emitted('stop')).toHaveLength(1)
  })
})

describe('SgToolCall', () => {
  it('is a disclosure with announced status and pretty JSON arguments', async () => {
    const wrapper = mount(SgToolCall, {
      props: { name: 'metrics.query', status: 'success', duration: 1500, args: { a: 1 } },
      slots: { default: 'ok' },
    })
    const button = wrapper.get('button')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(wrapper.get('[role="status"]').text()).toBe('Done')
    expect(wrapper.text()).toContain('1.5 s')
    await button.trigger('click')
    expect(button.attributes('aria-expanded')).toBe('true')
    expect(wrapper.get(`#${button.attributes('aria-controls')}`).text()).toContain('"a": 1')
  })

  it('opens automatically when the call fails', async () => {
    const wrapper = mount(SgToolCall, { props: { name: 'x', status: 'running' } })
    await wrapper.setProps({ status: 'error' })
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
  })
})

describe('SgTokenUsage', () => {
  it('is a meter with a complete value text and escalating tone', () => {
    const wrapper = mount(SgTokenUsage, {
      props: {
        limit: 100,
        locale: 'en-US',
        segments: [
          { label: 'In', value: 60 },
          { label: 'Out', value: 20 },
        ],
      },
    })
    const meter = wrapper.get('[role="meter"]')
    expect(meter.attributes('aria-valuenow')).toBe('80')
    expect(meter.attributes('aria-valuetext')).toBe('80 of 100 tokens (80%): In 60, Out 20')
    expect(wrapper.attributes('data-tone')).toBe('warning')
  })
})

describe('SgDock', () => {
  const items = [
    { id: 'a', label: 'Home' },
    { id: 'b', label: 'Metrics', disabled: true },
    { id: 'c', label: 'Agents', href: '/agents' },
  ]

  it('is a labelled navigation with one tab stop and aria-current', () => {
    const wrapper = mount(SgDock, { props: { items, active: 'c', label: 'Primary' } })
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Primary')
    const controls = wrapper.findAll('.item')
    expect(controls.map((c) => c.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
    expect(controls[2]!.attributes('aria-current')).toBe('page')
    expect(controls[2]!.element.tagName).toBe('A')
  })

  it('moves focus with arrow keys, skipping disabled items, and never selects a disabled item', async () => {
    const wrapper = mount(SgDock, { props: { items }, attachTo: document.body })
    const controls = wrapper.findAll('.item')
    await controls[0]!.trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(controls[2]!.element)
    await controls[1]!.trigger('click')
    expect(wrapper.emitted('select')).toBeUndefined()
    await controls[0]!.trigger('click')
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ id: 'a' })
    wrapper.unmount()
  })
})

describe('SgBentoGrid', () => {
  it('passes columns and spans as custom properties', async () => {
    const wrapper = mount(SgBentoGrid, {
      props: { columns: 3 },
      slots: { default: () => h(SgBentoItem, { colSpan: 2, rowSpan: 2 }, () => 'x') },
    })
    await nextTick()
    expect(wrapper.get('.sg-bento').attributes('style')).toContain('--_cols: 3')
    expect(wrapper.get('.sg-bento-item').attributes('style')).toContain('--_c: 2')
  })
})

describe('SgStat trend', () => {
  it('separates direction (trend) from meaning (deltaTone)', () => {
    const wrapper = mount(SgStat, {
      props: { label: 'Latency', value: 640, delta: '+18 ms', deltaTone: 'negative', trend: 'up' },
    })
    expect(wrapper.text()).toContain('▲')
    const legacy = mount(SgStat, {
      props: { label: 'x', value: 1, delta: '1', deltaTone: 'negative' },
    })
    expect(legacy.text()).toContain('▼')
  })
})
