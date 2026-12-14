import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SgAlert from '../components/SgAlert.vue'
import SgDescriptionList from '../components/SgDescriptionList.vue'
import SgEmptyState from '../components/SgEmptyState.vue'
import SgPageHeader from '../components/SgPageHeader.vue'
import SgSectionHeader from '../components/SgSectionHeader.vue'
import SgStat from '../components/SgStat.vue'
import SgTimeline from '../components/SgTimeline.vue'

describe('SgPageHeader', () => {
  it('renders an h1 title by default with eyebrow, description and slots', () => {
    const wrapper = mount(SgPageHeader, {
      props: { title: 'Projects', eyebrow: 'Workspace', description: 'Manage everything.' },
      slots: { actions: '<button>New</button>', meta: '<span>Updated now</span>' },
    })
    expect(wrapper.find('h1').text()).toBe('Projects')
    expect(wrapper.text()).toContain('Workspace')
    expect(wrapper.text()).toContain('Manage everything.')
    expect(wrapper.find('.actions button').text()).toBe('New')
    expect(wrapper.find('.meta').text()).toBe('Updated now')
  })

  it('honours the heading level prop', () => {
    const wrapper = mount(SgPageHeader, { props: { title: 'Billing', level: 2 } })
    expect(wrapper.find('h2').exists()).toBe(true)
    expect(wrapper.find('h1').exists()).toBe(false)
  })
})

describe('SgSectionHeader', () => {
  it('renders a compact heading with the requested level', () => {
    const wrapper = mount(SgSectionHeader, {
      props: { title: 'Members', level: 3, description: 'People with access.' },
      slots: { actions: '<button>Invite</button>' },
    })
    expect(wrapper.find('h3').text()).toBe('Members')
    expect(wrapper.text()).toContain('People with access.')
    expect(wrapper.find('.actions button').exists()).toBe(true)
  })
})

describe('SgEmptyState', () => {
  it('renders icon, title, description and actions slots', () => {
    const wrapper = mount(SgEmptyState, {
      props: { title: 'Nothing here', description: 'Create the first item.' },
      slots: {
        icon: '<svg data-test="icon" />',
        actions: '<button>Create</button>',
      },
    })
    expect(wrapper.find('h3').text()).toBe('Nothing here')
    expect(wrapper.find('.desc').text()).toBe('Create the first item.')
    expect(wrapper.find('.icon').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('svg[data-test="icon"]').exists()).toBe(true)
    expect(wrapper.find('.actions button').text()).toBe('Create')
  })
})

describe('SgStat', () => {
  it('shows label, value, unit, delta glyph and spoken context', () => {
    const wrapper = mount(SgStat, {
      props: {
        label: 'Uptime',
        value: '99.98',
        unit: '%',
        delta: '0.04%',
        deltaTone: 'positive',
        deltaLabel: 'over the last 30 days',
        hint: 'All regions',
      },
    })
    expect(wrapper.text()).toContain('Uptime')
    expect(wrapper.find('.value').text()).toBe('99.98')
    expect(wrapper.find('.unit').text()).toBe('%')
    expect(wrapper.find('.delta').text()).toContain('▲')
    expect(wrapper.find('.delta').text()).toContain('over the last 30 days')
    expect(wrapper.find('.glyph').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.hint').text()).toBe('All regions')
  })

  it('uses a neutral glyph for the default delta tone', () => {
    const wrapper = mount(SgStat, { props: { label: 'Users', value: 8, delta: 'No change' } })
    expect(wrapper.find('.glyph').text()).toBe('•')
    expect(wrapper.find('.delta').attributes('data-tone')).toBe('neutral')
  })
})

describe('SgAlert', () => {
  it('is a note by default and switches live roles by tone', () => {
    const note = mount(SgAlert, { props: { title: 'Heads up' } })
    expect(note.attributes('role')).toBe('note')
    const warning = mount(SgAlert, { props: { tone: 'warning', live: true } })
    expect(warning.attributes('role')).toBe('alert')
    const danger = mount(SgAlert, { props: { tone: 'danger', live: true } })
    expect(danger.attributes('role')).toBe('alert')
    const success = mount(SgAlert, { props: { tone: 'success', live: true } })
    expect(success.attributes('role')).toBe('status')
  })

  it('emits dismiss and exposes actions slot', async () => {
    const wrapper = mount(SgAlert, {
      props: { tone: 'danger', title: 'Failed', dismissible: true },
      slots: { actions: '<button>Retry</button>' },
      global: { provide: {} },
    })
    expect(wrapper.find('.description').exists()).toBe(false)
    await wrapper.find('.close').trigger('click')
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
    expect(wrapper.find('.close').attributes('aria-label')).toBe('Dismiss')
    expect(wrapper.find('.actions button').text()).toBe('Retry')
  })
})

describe('SgTimeline', () => {
  it('renders an ordered list with time, status and tones', () => {
    const wrapper = mount(SgTimeline, {
      props: {
        label: 'Recent events',
        items: [
          {
            id: 'a',
            title: 'Deployed',
            description: 'Release shipped',
            time: '09:42',
            datetime: '2026-12-14T09:42:00Z',
            status: 'Resolved',
            tone: 'success',
          },
          { id: 'b', title: 'Queued' },
        ],
      },
    })
    expect(wrapper.find('ol').attributes('aria-label')).toBe('Recent events')
    const items = wrapper.findAll('li')
    expect(items).toHaveLength(2)
    expect(items[0]!.attributes('data-tone')).toBe('success')
    expect(items[0]!.find('time').attributes('datetime')).toBe('2026-12-14T09:42:00Z')
    expect(items[0]!.find('.status').text()).toBe('Resolved')
    expect(items[1]!.attributes('data-tone')).toBe('neutral')
    expect(items[1]!.find('time').exists()).toBe(false)
  })
})

describe('SgDescriptionList', () => {
  it('renders semantic terms and values, supports mono and a value slot', () => {
    const wrapper = mount(SgDescriptionList, {
      props: {
        columns: 2,
        items: [
          { term: 'Region', description: 'eu-west-1' },
          { term: 'Release', description: '2.4.1', mono: true },
          { term: 'Owner', description: 'Maya' },
        ],
      },
      slots: {
        value: `<template #value="{ item }"><span data-slot v-if="item.term === 'Owner'">Custom</span></template>`,
      },
    })
    expect(wrapper.find('dl').attributes('style')).toContain('--cols: 2')
    expect(wrapper.findAll('dt')).toHaveLength(3)
    expect(wrapper.findAll('dd')[1]!.classes()).toEqual(
      expect.arrayContaining(['sg-mono', 'sg-numeric']),
    )
    expect(wrapper.find('[data-slot]').text()).toBe('Custom')
  })
})
