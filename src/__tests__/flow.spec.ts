import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SgFlow from '../components/SgFlow.vue'

describe('SgFlow', () => {
  it('exposes labelled selectable stages and emits the chosen id', async () => {
    const wrapper = mount(SgFlow, {
      props: {
        label: 'Energy stages',
        modelValue: 'a',
        steps: [
          { id: 'a', label: 'Solar', status: 'Online' },
          { id: 'b', label: 'Grid', value: '2 kW' },
        ],
      },
    })
    expect(wrapper.find('ol').attributes('aria-label')).toBe('Energy stages')
    const buttons = wrapper.findAll('button')
    expect(buttons.map((button) => button.attributes('aria-pressed'))).toEqual(['true', 'false'])
    await buttons[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b'])
    expect(wrapper.emitted('select')?.[0]).toEqual(['b'])
    await wrapper.setProps({ modelValue: 'b' })
    expect(buttons[1]!.attributes('aria-pressed')).toBe('true')
  })
})
