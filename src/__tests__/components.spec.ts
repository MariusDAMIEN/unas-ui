import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { describe, expect, it } from 'vitest'
import { mergeLabels, UNAS_LABELS } from '../labels'
import SgField from '../components/SgField.vue'
import SgKbd from '../components/SgKbd.vue'
import SgNavRail from '../components/SgNavRail.vue'
import SgAppFrame from '../components/SgAppFrame.vue'
import type { NavGroup } from '../types'

const groups: NavGroup[] = [
  { id: 'a', items: [{ id: 'today', label: 'Today' }] },
  {
    id: 'm',
    label: 'Modules',
    items: [
      { id: 'docs', label: 'Documents', count: 3 },
      { id: 'fin', label: 'Finance', locked: true },
    ],
  },
]

describe('SgNavRail', () => {
  it('keeps navigation references unique across instances', () => {
    const wrapper = mount(
      defineComponent({
        render: () =>
          h('div', [
            h(SgNavRail, { groups }),
            h(SgNavRail, { groups }),
            h(SgAppFrame),
            h(SgAppFrame),
          ]),
      }),
    )
    const lists = wrapper.findAll('ul[aria-labelledby]')
    const labels = lists.map((list) => list.attributes('aria-labelledby'))
    expect(new Set(labels).size).toBe(2)
    for (const id of labels)
      expect(wrapper.findAll('[id]').filter((el) => el.attributes('id') === id)).toHaveLength(1)
    const controls = wrapper.findAll('[aria-controls]').map((el) => el.attributes('aria-controls'))
    expect(new Set(controls).size).toBe(2)
    for (const id of controls)
      expect(wrapper.findAll('[id]').filter((el) => el.attributes('id') === id)).toHaveLength(1)
  })

  it('marks the active entry and announces counts and restricted access', () => {
    const wrapper = mount(SgNavRail, { props: { groups, modelValue: 'docs' } })
    const current = wrapper.find('[aria-current="page"]')
    expect(current.text()).toContain('Documents')
    expect(current.text()).toContain('3 pending')
    expect(wrapper.findAll('[aria-current]')).toHaveLength(1)
    expect(wrapper.text()).toContain('(restricted access)')
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Main navigation')
    expect(wrapper.find('ul[aria-labelledby]').exists()).toBe(true)
  })

  it('changes entry on click and emits the selection', async () => {
    const wrapper = mount(SgNavRail, { props: { groups, modelValue: 'today' } })
    await wrapper.findAll('button.it')[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['fin'])
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ id: 'fin' })
  })

  it('uses labels provided by the host runtime', () => {
    const labels = mergeLabels({
      mainNavigation: 'Navigation principale',
      restrictedAccess: '(accès restreint)',
      pendingSuffix: ' en attente',
    })
    const wrapper = mount(SgNavRail, {
      props: { groups, modelValue: 'today' },
      global: {
        plugins: [
          {
            install(app) {
              app.provide(UNAS_LABELS, labels)
            },
          },
        ],
      },
    })
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Navigation principale')
    expect(wrapper.text()).toContain('(accès restreint)')
    expect(wrapper.text()).toContain('3 en attente')
  })
  it('renders a link when the entry has an href', () => {
    const wrapper = mount(SgNavRail, {
      props: { groups: [{ id: 'g', items: [{ id: 'x', label: 'Colors', href: '#colors' }] }] },
    })
    expect(wrapper.find('a.it').attributes('href')).toBe('#colors')
  })

  it('renders expanded by default without collapsed class or title tooltips', () => {
    const wrapper = mount(SgNavRail, { props: { groups, modelValue: 'docs' } })
    expect(wrapper.find('.sg-rail').classes()).not.toContain('is-collapsed')
    expect(wrapper.findAll('.it').every((el) => el.attributes('title') === undefined)).toBe(true)
    expect(
      wrapper.findAll('.it-n').every((el) => !el.classes().includes('sg-visually-hidden')),
    ).toBe(true)
    expect(wrapper.find('.rail-brand-compact').exists()).toBe(false)
  })

  it('collapses to icons while keeping accessible labels, statuses and tooltips', () => {
    const rich: NavGroup[] = [
      {
        id: 'main',
        label: 'Main',
        items: [
          { id: 'home', label: 'Overview', href: '#home' },
          { id: 'docs', label: 'Documents', count: 3 },
        ],
      },
      {
        id: 'more',
        label: 'More',
        items: [
          { id: 'fin', label: 'Finance', locked: true },
          { id: 'team', label: 'Team', total: 8 },
        ],
      },
    ]
    const wrapper = mount(SgNavRail, {
      props: { groups: rich, modelValue: 'docs', collapsed: true },
    })
    expect(wrapper.find('.sg-rail').classes()).toContain('is-collapsed')
    const entries = wrapper.findAll('.it')
    expect(entries).toHaveLength(4)
    expect(entries.map((el) => el.attributes('title'))).toEqual([
      'Overview',
      'Documents',
      'Finance',
      'Team',
    ])
    for (const entry of entries) {
      expect(entry.attributes('aria-hidden')).toBeUndefined()
      expect(entry.text().trim().length).toBeGreaterThan(0)
    }
    expect(
      wrapper.findAll('.it-n').every((el) => el.classes().includes('sg-visually-hidden')),
    ).toBe(true)
    expect(wrapper.text()).toContain('Documents')
    expect(wrapper.text()).toContain('3 pending')
    expect(wrapper.text()).toContain('(restricted access)')
    expect(wrapper.find('[aria-current="page"]').text()).toContain('Documents')
    expect(wrapper.find('.it-total').exists()).toBe(false)
    const list = wrapper.find('ul[aria-labelledby]')
    const headingId = list.attributes('aria-labelledby')!
    const heading = wrapper.find(`[id="${headingId}"]`)
    expect(heading.exists()).toBe(true)
    expect(heading.classes()).toContain('sg-visually-hidden')
    expect(heading.text()).toContain('Main')
    expect(wrapper.find('.rail-brand-compact .sg-visually-hidden').text()).toBe('UNAS')
  })

  it('returns to the expanded rail when collapsed is toggled off', async () => {
    const wrapper = mount(SgNavRail, { props: { groups, modelValue: 'docs', collapsed: true } })
    expect(wrapper.find('.sg-rail').classes()).toContain('is-collapsed')
    await wrapper.setProps({ collapsed: false })
    expect(wrapper.find('.sg-rail').classes()).not.toContain('is-collapsed')
    expect(wrapper.findAll('.it').every((el) => el.attributes('title') === undefined)).toBe(true)
    expect(
      wrapper.findAll('.it-n').every((el) => !el.classes().includes('sg-visually-hidden')),
    ).toBe(true)
    expect(wrapper.find('.rail-brand-compact').exists()).toBe(false)
    expect(wrapper.find('.sg-brand').text()).toContain('UNAS')
  })
})

describe('SgField', () => {
  it('links label, hint and error to the control', () => {
    const wrapper = mount(SgField, {
      props: { label: 'Title', hint: 'Short', error: 'Required', required: true },
      slots: {
        default: `<template #default="{ id, describedby, invalid }">
          <input :id="id" :aria-describedby="describedby" :aria-invalid="invalid" />
        </template>`,
      },
    })
    const input = wrapper.find('input')
    const id = input.attributes('id')!
    expect(wrapper.find('label').attributes('for')).toBe(id)
    expect(input.attributes('aria-describedby')).toBe(`${id}-hint ${id}-error`)
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(wrapper.text()).toContain('(required)')
    expect(wrapper.find('.sg-field-error').attributes('role')).toBe('alert')
  })
})

describe('SgField composite', () => {
  it('gives the label id without a for pointing to a non-labelable element', () => {
    const wrapper = mount(SgField, {
      props: { label: 'Domain', hint: 'Help', composite: true },
      slots: {
        default: `<template #default="{ labelId, describedby }">
          <span role="combobox" tabindex="0" :aria-labelledby="labelId" :aria-describedby="describedby" />
        </template>`,
      },
    })
    const label = wrapper.find('label')
    const combo = wrapper.find('[role="combobox"]')
    expect(label.attributes('for')).toBeUndefined()
    expect(combo.attributes('aria-labelledby')).toBe(label.attributes('id'))
    expect(combo.attributes('aria-describedby')).toMatch(/-hint$/)
  })
})

describe('SgKbd', () => {
  it('shows Ctrl outside Apple platforms and spells it out', () => {
    const wrapper = mount(SgKbd, { props: { keys: 'mod+K' } })
    expect(wrapper.find('[aria-hidden="true"]').text()).toBe('Ctrl K')
    expect(wrapper.find('.sg-visually-hidden').text()).toBe('Control K')
  })
})
