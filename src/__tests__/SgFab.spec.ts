import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SgFab from '../components/SgFab.vue'
import { SOFT_GLASS, type SoftGlassView } from '../softglass'
import { DEFAULT_LABELS } from '../labels'

const softGlass: SoftGlassView = {
  choices: { theme: 'light', motion: 'system', transparency: 'system', density: 'standard' },
  dark: { value: false },
  reduceMotion: { value: false },
  reduceTransparency: { value: false },
  labels: DEFAULT_LABELS,
}

function mountFab(
  options: { props?: Record<string, unknown>; slots?: Record<string, unknown> } = {},
) {
  return mount(SgFab, {
    props: options.props as never,
    slots: options.slots as never,
    global: { provide: { [SOFT_GLASS]: softGlass } },
  })
}

function buttonOf(wrapper: ReturnType<typeof mountFab>) {
  return wrapper.find('button.p-button')
}

describe('SgFab', () => {
  it('renders a round floating button with the accessible name and default icon', () => {
    const wrapper = mountFab({ props: { label: 'Créer un projet' } })
    const button = buttonOf(wrapper)
    expect(button.exists()).toBe(true)
    expect(button.attributes('aria-label')).toBe('Créer un projet')
    expect(button.attributes('disabled')).toBeUndefined()
    expect(wrapper.classes()).toContain('sg-fab--bottom-right')
    // Default icon (Plus) rendered, hidden from assistive technologies.
    expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(true)
  })

  it('is a native button: click activates it and Enter/Space activate it natively', async () => {
    const wrapper = mountFab({ props: { label: 'Créer un projet' } })
    const button = buttonOf(wrapper)
    expect(button.element.tagName).toBe('BUTTON')
    expect(button.attributes('type')).toBe('button')
    await button.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('does not emit click when disabled', async () => {
    const wrapper = mountFab({ props: { label: 'Créer un projet', disabled: true } })
    const button = buttonOf(wrapper)
    expect(button.attributes('disabled')).toBeDefined()
    await button.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('does not emit click when loading and shows a spinner', async () => {
    const wrapper = mountFab({ props: { label: 'Enregistrement…', loading: true } })
    const button = buttonOf(wrapper)
    expect(button.attributes('disabled')).toBeDefined()
    expect(wrapper.find('.sg-fab-spinner').exists()).toBe(true)
    await button.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('supports the icon slot and the other positions', () => {
    const wrapper = mountFab({
      props: { label: 'Partager', position: 'top-left' },
      slots: { icon: '<svg data-test="icon" />' },
    })
    expect(wrapper.classes()).toContain('sg-fab--top-left')
    expect(wrapper.find('svg[data-test="icon"]').exists()).toBe(true)
    expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(false)
  })
})
