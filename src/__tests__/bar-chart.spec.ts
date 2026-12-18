import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SgBarChart from '../components/SgBarChart.vue'

describe('SgBarChart', () => {
  it('scales observations and exposes a readable data table', async () => {
    const wrapper = mount(SgBarChart, {
      props: {
        label: 'Energy',
        unit: 'kWh',
        points: [
          { label: 'A', value: 10 },
          { label: 'B', value: 20, displayValue: '20.0' },
        ],
      },
    })
    expect(wrapper.find('caption').text()).toBe('Energy')
    expect(wrapper.findAll('tbody tr').map((row) => row.text())).toEqual(['A10 kWh', 'B20.0 kWh'])
    expect(wrapper.findAll('.bar').map((bar) => bar.attributes('style'))).toEqual([
      'height: 50%;',
      'height: 100%;',
    ])
    await wrapper.setProps({
      points: [
        { label: 'C', value: 0 },
        { label: 'D', value: -1 },
        { label: 'E', value: NaN },
      ],
    })
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.find('.bar').attributes('style')).toBe('height: 0%;')
  })
  it('shows the provided empty state when no valid data is available', () => {
    const wrapper = mount(SgBarChart, {
      props: { label: 'Energy', points: [], emptyLabel: 'No readings' },
    })
    expect(wrapper.text()).toContain('No readings')
    expect(wrapper.find('table').exists()).toBe(false)
  })
})
