import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SgFact from '../components/SgFact.vue'
import { displayedFactStatus } from '../facts'

describe('fact status', () => {
  it('never displays verified without a non-empty source', () => {
    expect(displayedFactStatus('verified', 'Meter')).toBe('verified')
    expect(displayedFactStatus('verified', undefined)).toBe('toverify')
    expect(displayedFactStatus('verified', '  ')).toBe('toverify')
    expect(displayedFactStatus('hypothesis', undefined)).toBe('hypothesis')
  })
})

describe('SgFact', () => {
  it('is a button named by its value, status and source', () => {
    const wrapper = mount(SgFact, {
      props: { value: '21.4', unit: '°C', status: 'verified', source: 'Probe' },
    })
    const button = wrapper.find('button')
    expect(button.attributes('type')).toBe('button')
    expect(button.classes()).toContain('sg-fact--verified')
    expect(button.text()).toContain('(Verified · Probe)')
  })

  it('shows a fact declared verified without a source as to verify', () => {
    const wrapper = mount(SgFact, { props: { value: '3', status: 'verified' } })
    expect(wrapper.classes()).toContain('sg-fact--toverify')
    expect(wrapper.text()).toContain('(To verify)')
    expect(wrapper.find('.flag').exists()).toBe(true)
  })

  it('opens the bubble on focus, closes it on Escape without propagating, reopens on click', async () => {
    const wrapper = mount(SgFact, {
      props: { value: '45', status: 'hypothesis', source: 'Estimate' },
      attachTo: document.body,
    })
    const button = wrapper.find('button')
    await button.trigger('focus')
    expect(wrapper.find('[data-sg-fact-tip]').exists()).toBe(true)

    let propagated = false
    const listener = () => (propagated = true)
    window.addEventListener('keydown', listener)
    await button.trigger('keydown', { key: 'Escape' })
    window.removeEventListener('keydown', listener)
    expect(wrapper.find('[data-sg-fact-tip]').exists()).toBe(false)
    expect(propagated).toBe(false)

    await button.trigger('click')
    expect(wrapper.find('[data-sg-fact-tip]').exists()).toBe(true)
    await button.trigger('click')
    expect(wrapper.find('[data-sg-fact-tip]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('lets Escape through when the bubble is already closed', async () => {
    const wrapper = mount(SgFact, {
      props: { value: '1', status: 'verified', source: 'S' },
      attachTo: document.body,
    })
    const button = wrapper.find('button')
    await button.trigger('focus')
    await button.trigger('keydown', { key: 'Escape' })
    let propagated = false
    const listener = () => (propagated = true)
    window.addEventListener('keydown', listener)
    await button.trigger('keydown', { key: 'Escape' })
    window.removeEventListener('keydown', listener)
    expect(propagated).toBe(true)
    wrapper.unmount()
  })
})
