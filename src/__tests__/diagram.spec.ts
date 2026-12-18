import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SgDiagram from '../components/SgDiagram.vue'

describe('SgDiagram', () => {
  it('moves nodes with the keyboard and provides bounded zoom controls', async () => {
    const wrapper = mount(SgDiagram, {
      props: {
        label: 'Network',
        editable: true,
        zoomControls: true,
        nodes: [{ id: 'a', label: 'A', x: 50, y: 50 }],
        edges: [],
      },
    })
    await wrapper.find('.diagram-node').trigger('keydown', { key: 'ArrowRight', shiftKey: true })
    expect(wrapper.emitted('move')?.[0]).toEqual([{ id: 'a', x: 55, y: 50 }])
    await wrapper.get('[aria-label="Zoom in"]').trigger('click')
    expect(wrapper.get('[aria-label="Reset zoom"]').text()).toBe('125%')
    await wrapper.get('[aria-label="Reset zoom"]').trigger('click')
    expect(wrapper.get('[aria-label="Reset zoom"]').text()).toBe('100%')
  })
  it('exposes connections and selection while ignoring missing endpoints', async () => {
    const wrapper = mount(SgDiagram, {
      props: {
        label: 'Energy network',
        modelValue: 'a',
        animated: true,
        nodes: [
          { id: 'a', label: 'Solar', x: 20, y: 50 },
          { id: 'b', label: 'Grid', x: 80, y: 50 },
        ],
        edges: [
          { id: 'link', from: 'a', to: 'b', reverse: true },
          { id: 'missing', from: 'a', to: 'c' },
        ],
      },
    })
    expect(wrapper.find('[role="group"]').attributes('aria-label')).toBe('Energy network')
    expect(wrapper.find('.sg-visually-hidden').text()).toContain('Grid → Solar')
    expect(wrapper.findAll('.wire-base')).toHaveLength(1)
    expect(wrapper.find('.wire-flow').classes()).toContain('reverse')
    expect(wrapper.find('.wire-flow').classes()).toContain('animated')
    await wrapper.findAll('button')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b'])
    await wrapper.setProps({ modelValue: 'b' })
    expect(wrapper.findAll('button')[1]!.attributes('aria-pressed')).toBe('true')
  })
})
