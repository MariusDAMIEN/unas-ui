// PrimeVue stylesheet generated at build time: it must be identical, sheet by sheet, to what PrimeVue would
// inject itself with the same preset. Catalog controls are rendered with the original PrimeVue runtime
// (computed and injected theme) and each injected <style> tag is compared.
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, withDirectives, resolveDirective } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import Tooltip from 'primevue/tooltip'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Dialog from 'primevue/dialog'
import Drawer from 'primevue/drawer'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Menu from 'primevue/menu'
import Popover from 'primevue/popover'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
import Toast from 'primevue/toast'
import ToggleSwitch from 'primevue/toggleswitch'

import {
  buildPrimeVueCss,
  PRIMEVUE_THEME_OPTIONS,
  primeVueStyleSpecifiers,
} from '../build/primevue-css'
import { PRIMEVUE_COMPONENTS } from '../primevue-catalog'
import { UnasSoftGlass } from '../preset'

const Catalogue = defineComponent({
  setup() {
    const toast = useToast()
    return { toast }
  },
  mounted() {
    this.toast.add({ severity: 'secondary', summary: 'Synthèse', life: 0 })
    ;(this.$refs.popover as { show(e: Event, t: HTMLElement): void }).show(
      new Event('click'),
      this.$el as HTMLElement,
    )
  },
  render() {
    const tooltip = resolveDirective('tooltip')!
    return h('div', [
      withDirectives(h(Button, { label: 'Bouton', badge: '2', loading: true }), [
        [tooltip, 'Aide'],
      ]),
      h(Checkbox, { binary: true, modelValue: false }),
      h(IconField, () => [h(InputIcon), h(InputText, { modelValue: '' })]),
      h(Select, { options: ['a', 'b'], modelValue: 'a', showClear: true, filter: true }),
      h(SelectButton, { options: ['Jour', 'Nuit'], modelValue: 'Jour' }),
      h(ToggleSwitch, { modelValue: true }),
      h(Menu, { model: [{ label: 'Élément' }] }),
      h(Popover, { ref: 'popover' }, () => 'Contenu'),
      h(Dialog, { visible: true, header: 'Fenêtre', maximizable: true }),
      h(Drawer, { visible: true, header: 'Fiche' }),
      h(Toast),
    ])
  },
})

describe('build-time generated PrimeVue stylesheet', () => {
  it('covers the whole public catalog and its subcomponents', () => {
    const specs = primeVueStyleSpecifiers()
    for (const name of PRIMEVUE_COMPONENTS) expect(specs).toContain(`primevue/${name}`)
    expect(specs).toEqual(expect.arrayContaining(['primevue/togglebutton', 'primevue/badge']))
    for (const name of [
      'accordion',
      'autocomplete',
      'datatable',
      'datepicker',
      'inputnumber',
      'inputotp',
      'message',
      'multiselect',
      'paginator',
      'password',
      'progressbar',
      'radiobutton',
      'skeleton',
      'slider',
      'tabs',
      'tag',
      'textarea',
      'timeline',
    ]) {
      expect(specs).toContain(`primevue/${name}`)
    }
  })

  afterEach(() => vi.unstubAllGlobals())

  it('reproduces every sheet PrimeVue would inject', async () => {
    // jsdom has no matchMedia (orientation watched by Select).
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }))
    const generated = await buildPrimeVueCss()
    document.head.innerHTML = ''
    const wrapper = mount(Catalogue, {
      attachTo: document.body,
      global: {
        plugins: [
          [PrimeVue, { theme: { preset: UnasSoftGlass, options: PRIMEVUE_THEME_OPTIONS } }],
          ToastService,
        ],
        directives: { tooltip: Tooltip },
      },
    })
    await flushPromises()
    const injected = new Map(
      [...document.head.querySelectorAll('style[data-primevue-style-id]')]
        .map((s) => [s.getAttribute('data-primevue-style-id')!, s.textContent ?? ''] as const)
        .filter(([, css]) => css !== ''),
    )
    expect(injected.size).toBeGreaterThan(20)
    for (const [name, css] of injected) {
      expect(generated.sheets.get(name), `sheet "${name}"`).toBe(css)
    }
    // Common theme and rendered component sheets all appear in the generated stylesheet.
    expect([...injected.keys()]).toEqual(
      expect.arrayContaining(['base', 'primitive-variables', 'semantic-variables', 'button-style']),
    )
    wrapper.unmount()
  })
})
