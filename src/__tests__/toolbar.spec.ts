import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import SgToolbar from '../components/SgToolbar.vue'
import { SgToolbar as ExportedToolbar, DEFAULT_LABELS as ExportedLabels } from '../index'
import { createSoftGlass, type SoftGlass } from '../softglass'
import { DEFAULT_LABELS, UNAS_LABELS, type UnasLabels } from '../labels'

const wrappers: VueWrapper[] = []
let runtime: SoftGlass | undefined

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  runtime?.dispose()
  runtime = undefined
  document.body.innerHTML = ''
})

const GROUPS_TEMPLATE = `
  <div role="group" aria-label="History">
    <button id="undo" type="button">Undo</button>
    <button id="redo" type="button" disabled>Redo</button>
    <button id="copy" type="button">Copy</button>
  </div>
  <div role="group" aria-label="Insert">
    <button id="paste" type="button" aria-disabled="true">Paste</button>
    <a id="link" href="#link">Link</a>
    <button id="hidden" type="button" hidden>Hidden</button>
    <button id="export" type="button">Export</button>
  </div>
`

interface ToolbarProps {
  orientation?: 'horizontal' | 'vertical'
  ariaLabel?: string
  loop?: boolean
  class?: string
  style?: string
  id?: string
  'aria-describedby'?: string
  'data-test'?: string
}

function mountToolbar(
  options: {
    props?: ToolbarProps
    slots?: Record<string, string>
    container?: HTMLElement
    labels?: UnasLabels
  } = {},
) {
  const wrapper = mount(SgToolbar, {
    props: options.props,
    slots: options.slots ?? { default: GROUPS_TEMPLATE },
    attachTo: options.container ?? document.body,
    global: options.labels ? { provide: { [UNAS_LABELS]: options.labels } } : {},
  })
  wrappers.push(wrapper as unknown as VueWrapper)
  return wrapper as unknown as VueWrapper
}

function el(id: string): HTMLElement {
  const node = document.getElementById(id)
  if (!node) throw new Error(`Missing element #${id}`)
  return node
}

function focus(id: string): HTMLElement {
  const node = el(id)
  node.focus()
  return node
}

function press(target: HTMLElement, key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  })
  target.dispatchEvent(event)
  return event
}

async function settle(): Promise<void> {
  await nextTick()
  await flushPromises()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe('SgToolbar public surface and ARIA', () => {
  it('is exported from the public entry point', () => {
    expect(ExportedToolbar).toBe(SgToolbar)
    expect(ExportedLabels.toolbar).toBe('Toolbar')
  })

  it('renders a toolbar root with orientation, label and group containers', () => {
    const wrapper = mountToolbar()
    const root = wrapper.element as HTMLElement
    expect(root.getAttribute('role')).toBe('toolbar')
    expect(root.getAttribute('aria-orientation')).toBe('horizontal')
    expect(root.getAttribute('aria-label')).toBe('Toolbar')
    expect(root.getAttribute('data-orientation')).toBe('horizontal')
    expect(wrapper.findAll('[role="group"]')).toHaveLength(2)
    expect(wrapper.find('[role="group"]').attributes('aria-label')).toBe('History')
  })

  it('switches orientation and forwards inherited attributes to the root', () => {
    const wrapper = mountToolbar({
      props: {
        orientation: 'vertical',
        ariaLabel: 'Editing actions',
        class: 'custom-toolbar',
        style: 'max-width: 320px',
        id: 'editor-toolbar',
        'aria-describedby': 'toolbar-help',
        'data-test': 'toolbar',
      },
    })
    const root = wrapper.element as HTMLElement
    expect(root.getAttribute('aria-orientation')).toBe('vertical')
    expect(root.getAttribute('aria-label')).toBe('Editing actions')
    expect(root.getAttribute('data-orientation')).toBe('vertical')
    expect(root.classList.contains('sg-toolbar')).toBe(true)
    expect(root.classList.contains('custom-toolbar')).toBe(true)
    expect(root.style.maxWidth).toBe('320px')
    expect(root.id).toBe('editor-toolbar')
    expect(root.getAttribute('aria-describedby')).toBe('toolbar-help')
    expect(root.getAttribute('data-test')).toBe('toolbar')
  })

  it('lets an inherited aria-label attribute override the default label', () => {
    const wrapper = mountToolbar()
    const wrapperWithAttr = mount(SgToolbar, {
      attrs: { 'aria-label': 'Inherited label' },
      attachTo: document.body,
      slots: { default: GROUPS_TEMPLATE },
    })
    wrappers.push(wrapperWithAttr as unknown as VueWrapper)
    expect(wrapper.attributes('aria-label')).toBe('Toolbar')
    expect(wrapperWithAttr.attributes('aria-label')).toBe('Inherited label')
  })

  it('uses the localized toolbar label and accepts a createSoftGlass override', () => {
    expect(DEFAULT_LABELS.toolbar).toBe('Toolbar')
    runtime = createSoftGlass({ storage: null, labels: { toolbar: 'Barre d’outils' } })
    expect(runtime.labels.toolbar).toBe('Barre d’outils')

    const wrapper = mountToolbar({ labels: runtime.labels })
    expect(wrapper.attributes('aria-label')).toBe('Barre d’outils')
  })
})

describe('SgToolbar roving tabindex', () => {
  it('keeps a single focusable item and skips disabled, aria-disabled and hidden controls', () => {
    const wrapper = mountToolbar()
    expect(el('undo').getAttribute('tabindex')).toBe('0')
    for (const id of ['redo', 'copy', 'paste', 'link', 'hidden', 'export']) {
      expect(el(id).getAttribute('tabindex')).toBe('-1')
    }
    expect(wrapper.findAll('[tabindex="0"]')).toHaveLength(1)
  })

  it('picks the first enabled item when the first control is disabled or hidden', async () => {
    mountToolbar({
      slots: {
        default: `
          <button id="first" type="button" disabled>First</button>
          <button id="second" type="button" hidden>Second</button>
          <a id="third" href="#third">Third</a>
          <button id="fourth" type="button">Fourth</button>
        `,
      },
    })
    await settle()
    expect(el('first').getAttribute('tabindex')).toBe('-1')
    expect(el('second').getAttribute('tabindex')).toBe('-1')
    expect(el('third').getAttribute('tabindex')).toBe('0')
    expect(el('fourth').getAttribute('tabindex')).toBe('-1')
  })

  it('moves the tab stop on focusin (pointer or programmatic focus)', async () => {
    mountToolbar()
    const copy = focus('copy')
    copy.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(el('copy').getAttribute('tabindex')).toBe('0')
    expect(el('undo').getAttribute('tabindex')).toBe('-1')
  })

  it('updates when items are added, removed or toggled disabled', async () => {
    const Host = defineComponent({
      components: { SgToolbar },
      setup() {
        const showExtra = ref(false)
        const disableCopy = ref(false)
        return { showExtra, disableCopy }
      },
      template: `
        <SgToolbar>
          <button id="a" type="button">A</button>
          <button id="b" type="button" :disabled="disableCopy">B</button>
          <button v-if="showExtra" id="c" type="button">C</button>
        </SgToolbar>
      `,
    })
    const wrapper = mount(Host, { attachTo: document.body })
    wrappers.push(wrapper as unknown as VueWrapper)
    const vm = wrapper.vm as unknown as { showExtra: boolean; disableCopy: boolean }
    await settle()
    expect(el('a').getAttribute('tabindex')).toBe('0')

    vm.showExtra = true
    await settle()
    expect(el('c').getAttribute('tabindex')).toBe('-1')
    expect(el('a').getAttribute('tabindex')).toBe('0')

    const c = focus('c')
    c.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(el('c').getAttribute('tabindex')).toBe('0')
    expect(el('a').getAttribute('tabindex')).toBe('-1')

    vm.showExtra = false
    await settle()
    expect(document.getElementById('c')).toBeNull()
    expect(el('a').getAttribute('tabindex')).toBe('0')
    expect(el('b').getAttribute('tabindex')).toBe('-1')

    vm.disableCopy = true
    await settle()
    expect(el('b').getAttribute('tabindex')).toBe('-1')
    expect(el('a').getAttribute('tabindex')).toBe('0')
  })

  it('never makes a button hidden by display:none on a parent the keyboard entry point', async () => {
    const wrapper = mountToolbar({
      slots: {
        default: `
          <div role="group" aria-label="History" style="display:none">
            <button id="first" type="button">First</button>
            <button id="second" type="button">Second</button>
          </div>
          <button id="third" type="button">Third</button>
          <button id="fourth" type="button">Fourth</button>
        `,
      },
    })
    wrappers.push(wrapper as unknown as VueWrapper)
    await settle()

    expect(el('first').getAttribute('tabindex')).toBe('-1')
    expect(el('second').getAttribute('tabindex')).toBe('-1')
    expect(el('third').getAttribute('tabindex')).toBe('0')
    expect(el('fourth').getAttribute('tabindex')).toBe('-1')
    expect(wrapper.findAll('[tabindex="0"]')).toHaveLength(1)

    // Visible buttons stay reachable through keyboard navigation.
    focus('third')
    expect(press(el('third'), 'ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(el('fourth'))
    expect(press(el('fourth'), 'ArrowLeft').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(el('third'))
    expect(el('third').getAttribute('tabindex')).toBe('0')
  })

  it('recalculates the roving tabindex when a group is hidden or shown', async () => {
    const Host = defineComponent({
      components: { SgToolbar },
      setup() {
        const hideExtra = ref(false)
        return { hideExtra }
      },
      template: `
        <SgToolbar>
          <button id="one" type="button">One</button>
          <button id="two" type="button">Two</button>
          <div role="group" aria-label="Extra" :style="hideExtra ? { display: 'none' } : undefined">
            <button id="three" type="button">Three</button>
          </div>
        </SgToolbar>
      `,
    })
    const wrapper = mount(Host, { attachTo: document.body })
    wrappers.push(wrapper as unknown as VueWrapper)
    const vm = wrapper.vm as unknown as { hideExtra: boolean }
    await settle()

    expect(el('one').getAttribute('tabindex')).toBe('0')
    expect(el('two').getAttribute('tabindex')).toBe('-1')
    expect(el('three').getAttribute('tabindex')).toBe('-1')

    focus('three')
    expect(el('three').getAttribute('tabindex')).toBe('0')
    expect(el('one').getAttribute('tabindex')).toBe('-1')

    vm.hideExtra = true
    await settle()
    expect(el('three').getAttribute('tabindex')).toBe('-1')
    expect(el('one').getAttribute('tabindex')).toBe('0')

    vm.hideExtra = false
    await settle()
    expect(el('one').getAttribute('tabindex')).toBe('0')
    expect(el('three').getAttribute('tabindex')).toBe('-1')
  })
})

describe('SgToolbar keyboard navigation', () => {
  it('moves horizontally with ArrowRight/ArrowLeft and skips unavailable items', () => {
    mountToolbar()
    focus('undo')

    expect(press(el('undo'), 'ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(el('copy'))

    press(el('copy'), 'ArrowRight')
    expect(document.activeElement).toBe(el('link'))

    press(el('link'), 'ArrowRight')
    expect(document.activeElement).toBe(el('export'))

    press(el('export'), 'ArrowLeft')
    expect(document.activeElement).toBe(el('link'))

    press(el('link'), 'ArrowLeft')
    expect(document.activeElement).toBe(el('copy'))
    expect(el('copy').getAttribute('tabindex')).toBe('0')
    expect(el('export').getAttribute('tabindex')).toBe('-1')
  })

  it('wraps with the default loop enabled', () => {
    mountToolbar()
    focus('undo')
    press(el('undo'), 'ArrowLeft')
    expect(document.activeElement).toBe(el('export'))
    press(el('export'), 'ArrowRight')
    expect(document.activeElement).toBe(el('undo'))
  })

  it('does not wrap when loop is false', () => {
    mountToolbar({
      props: { loop: false },
      slots: {
        default: `
          <button id="one" type="button">One</button>
          <button id="two" type="button">Two</button>
          <button id="three" type="button">Three</button>
        `,
      },
    })
    focus('one')
    press(el('one'), 'ArrowLeft')
    expect(document.activeElement).toBe(el('one'))
    press(el('one'), 'ArrowRight')
    expect(document.activeElement).toBe(el('two'))
    press(el('two'), 'ArrowRight')
    expect(document.activeElement).toBe(el('three'))
    press(el('three'), 'ArrowRight')
    expect(document.activeElement).toBe(el('three'))
    press(el('three'), 'ArrowLeft')
    expect(document.activeElement).toBe(el('two'))
  })

  it('handles Home and End', () => {
    mountToolbar()
    focus('link')
    expect(press(el('link'), 'Home').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(el('undo'))
    press(el('undo'), 'End')
    expect(document.activeElement).toBe(el('export'))
    expect(el('export').getAttribute('tabindex')).toBe('0')
  })

  it('moves vertically with ArrowDown/ArrowUp and ignores horizontal arrows', () => {
    mountToolbar({ props: { orientation: 'vertical' } })
    focus('undo')

    const ignored = press(el('undo'), 'ArrowRight')
    expect(ignored.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(el('undo'))

    expect(press(el('undo'), 'ArrowDown').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(el('copy'))

    press(el('copy'), 'ArrowDown')
    expect(document.activeElement).toBe(el('link'))

    press(el('link'), 'ArrowUp')
    expect(document.activeElement).toBe(el('copy'))

    press(el('copy'), 'ArrowUp')
    expect(document.activeElement).toBe(el('undo'))
  })

  it('ignores vertical arrows in horizontal orientation', () => {
    mountToolbar()
    focus('undo')
    const event = press(el('undo'), 'ArrowDown')
    expect(event.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(el('undo'))
  })

  it('reverses horizontal arrows in an RTL container', () => {
    const container = document.createElement('div')
    container.setAttribute('dir', 'rtl')
    document.body.appendChild(container)
    mountToolbar({
      container,
      slots: {
        default: `
          <button id="one" type="button">One</button>
          <button id="two" type="button">Two</button>
          <button id="three" type="button">Three</button>
        `,
      },
    })
    focus('two')

    press(el('two'), 'ArrowRight')
    expect(document.activeElement).toBe(el('one'))

    press(el('one'), 'ArrowLeft')
    expect(document.activeElement).toBe(el('two'))

    press(el('two'), 'ArrowLeft')
    expect(document.activeElement).toBe(el('three'))
  })

  it('does not intercept keys inside text inputs, textareas or contenteditable elements', () => {
    mountToolbar({
      slots: {
        default: `
          <button id="bold" type="button">Bold</button>
          <input id="search" type="text" aria-label="Search" />
          <textarea id="note" aria-label="Note"></textarea>
          <div id="editable" contenteditable="true" role="textbox" aria-label="Comment">Text</div>
          <button id="italic" type="button">Italic</button>
        `,
      },
    })
    const search = focus('search')
    const searchEvent = press(search, 'ArrowRight')
    expect(searchEvent.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(search)

    const note = focus('note')
    const noteEvent = press(note, 'ArrowLeft')
    expect(noteEvent.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(note)

    const editable = focus('editable')
    const editableEvent = press(editable, 'ArrowDown')
    expect(editableEvent.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(editable)

    // Plain navigation still works from a toolbar button next to the fields.
    focus('bold')
    press(el('bold'), 'Home')
    expect(document.activeElement).toBe(el('bold'))
  })

  it('ignores modified arrows and default-prevented events', () => {
    mountToolbar()
    focus('undo')
    const modified = press(el('undo'), 'ArrowRight', { ctrlKey: true })
    expect(modified.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(el('undo'))

    const prevented = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    })
    prevented.preventDefault()
    el('undo').dispatchEvent(prevented)
    expect(document.activeElement).toBe(el('undo'))
  })
})

describe('SgToolbar theme guardrails', () => {
  it('uses only Soft Glass tokens and supports preferences and RTL logical properties', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/SgToolbar.vue'), 'utf8')
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(source).not.toMatch(/\brgba?\(/)
    expect(source).not.toMatch(/\b[1-9]\d*(?:\.\d+)?(?:ms|s)\b/)
    expect(source).not.toMatch(/border-radius:\s*\d/)
    expect(source).not.toMatch(/(?:padding|gap|inline-size|max-inline-size)[^;]*\b\d+px\b/)
    expect(source).toContain('prefers-reduced-motion')
    expect(source).toContain('prefers-reduced-transparency')
    expect(source).toContain('sg-reduce-transparency')
    expect(source).toContain('forced-colors')
    expect(source).toContain('var(--sg-glass)')
    expect(source).toContain('var(--sg-control-py)')
    expect(source).toContain('var(--sg-control-px)')
    expect(source).toContain('border-inline-start')
    expect(source).toContain('padding-inline')
    expect(source).toContain('text-align: start')
  })
})
