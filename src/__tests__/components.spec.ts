import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { mergeLabels, UNAS_LABELS } from '../labels'
import SgField from '../components/SgField.vue'
import SgKbd from '../components/SgKbd.vue'
import SgNavRail from '../components/SgNavRail.vue'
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
