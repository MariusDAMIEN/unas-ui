import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SgCodeBlock from '../components/SgCodeBlock.vue'
import { SgCodeBlock as ExportedCodeBlock, DEFAULT_LABELS as ExportedLabels } from '../index'
import { createSoftGlass } from '../softglass'
import { DEFAULT_LABELS, mergeLabels, UNAS_LABELS, type UnasLabels } from '../labels'

const CODE = "const greeting = 'hello'\nconsole.log(greeting)"

const wrappers: VueWrapper[] = []

function mountBlock(
  options: {
    props?: Record<string, unknown>
    labels?: UnasLabels
    slots?: Record<string, unknown>
    host?: HTMLElement
  } = {},
) {
  const wrapper = mount(SgCodeBlock, {
    props: { code: CODE, ...options.props },
    slots: options.slots as never,
    attachTo: options.host ?? document.body,
    global: options.labels ? { provide: { [UNAS_LABELS]: options.labels } } : {},
  })
  wrappers.push(wrapper as unknown as VueWrapper)
  return wrapper
}

function setClipboard(writeText?: (text: string) => Promise<void>): void {
  Object.defineProperty(navigator, 'clipboard', {
    value: writeText ? { writeText } : undefined,
    configurable: true,
  })
}

function setExecCommand(implementation?: (command: string) => boolean): void {
  if (!implementation) {
    delete (document as unknown as { execCommand?: unknown }).execCommand
    return
  }
  Object.defineProperty(document, 'execCommand', {
    value: vi.fn(implementation),
    configurable: true,
    writable: true,
  })
}

async function clickCopy(wrapper: VueWrapper): Promise<void> {
  await wrapper.find('button.sg-code-block-copy').trigger('click')
  await flushPromises()
}

function statusText(wrapper: VueWrapper): string {
  return wrapper.find('[role="status"]').text()
}

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  vi.useRealTimers()
  vi.restoreAllMocks()
  setClipboard(undefined)
  setExecCommand(undefined)
  document.body.innerHTML = ''
})

describe('SgCodeBlock rendering', () => {
  it('renders semantic pre/code with decorative line numbers hidden from assistive tech', () => {
    const wrapper = mountBlock()
    const pre = wrapper.find('pre.sg-code-block-pre')
    expect(pre.exists()).toBe(true)
    expect(pre.find('code.sg-code-block-code').exists()).toBe(true)

    const lines = wrapper.findAll('.sg-code-block-line')
    expect(lines).toHaveLength(2)
    expect(wrapper.findAll('.sg-code-block-text').map((node) => node.text())).toEqual([
      "const greeting = 'hello'",
      'console.log(greeting)',
    ])

    const gutters = wrapper.findAll('.sg-code-block-gutter')
    expect(gutters).toHaveLength(2)
    expect(gutters.map((node) => node.text())).toEqual(['1', '2'])
    expect(gutters.every((node) => node.attributes('aria-hidden') === 'true')).toBe(true)
  })

  it('does not number a trailing newline as an extra line', () => {
    const wrapper = mountBlock({ props: { code: 'a\nb\n' } })
    expect(wrapper.findAll('.sg-code-block-line')).toHaveLength(2)
    expect(wrapper.findAll('.sg-code-block-gutter').map((node) => node.text())).toEqual(['1', '2'])
  })

  it('separates every line in the semantic content, empty lines included', () => {
    const wrapper = mountBlock({ props: { code: 'a\nb', lineNumbers: false } })
    expect(wrapper.find('code.sg-code-block-code').text()).toBe('a\nb')
  })

  it('keeps a separator between empty lines too', () => {
    const wrapper = mountBlock({ props: { code: 'a\n\nb', lineNumbers: false } })
    expect(wrapper.find('code.sg-code-block-code').text()).toBe('a\n\nb')
  })

  it('does not add a separator after the last line', () => {
    const wrapper = mountBlock({ props: { code: 'a\nb\n', lineNumbers: false } })
    expect(wrapper.find('code.sg-code-block-code').text()).toBe('a\nb')
  })

  it('still separates lines when line numbers are shown, gutters stay hidden', () => {
    const wrapper = mountBlock({ props: { code: 'a\n\nb' } })
    expect(wrapper.find('code.sg-code-block-code').text()).toBe('1a\n2\n3b')
    const gutters = wrapper.findAll('.sg-code-block-gutter')
    expect(gutters).toHaveLength(3)
    expect(gutters.every((node) => node.attributes('aria-hidden') === 'true')).toBe(true)
  })

  it('renders a single line without any separator', () => {
    const wrapper = mountBlock({ props: { code: 'a', lineNumbers: false } })
    expect(wrapper.find('code.sg-code-block-code').text()).toBe('a')
  })

  it('renders filename, language badge and the copy button in the header', () => {
    const wrapper = mountBlock({ props: { filename: 'hello.ts', language: 'typescript' } })
    expect(wrapper.find('.sg-code-block-filename').text()).toBe('hello.ts')
    expect(wrapper.find('.sg-code-block-language').text()).toBe('typescript')
    expect(wrapper.find('code').attributes('data-language')).toBe('typescript')

    const button = wrapper.find('button.sg-code-block-copy')
    expect(button.exists()).toBe(true)
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('aria-label')).toBe('Copy code')
    expect(button.find('svg').attributes('aria-hidden')).toBe('true')
  })

  it('hides the header entirely when there is nothing to show', () => {
    const wrapper = mountBlock({
      props: { copyable: false, lineNumbers: false },
    })
    expect(wrapper.find('.sg-code-block-header').exists()).toBe(false)
    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.findAll('.sg-code-block-gutter')).toHaveLength(0)
    expect(wrapper.classes()).not.toContain('has-line-numbers')
  })

  it('omits line numbers when lineNumbers is false', () => {
    const wrapper = mountBlock({ props: { lineNumbers: false } })
    expect(wrapper.findAll('.sg-code-block-gutter')).toHaveLength(0)
    expect(wrapper.findAll('.sg-code-block-line')).toHaveLength(2)
  })

  it('hides the copy button when copyable is false', () => {
    const wrapper = mountBlock({ props: { copyable: false, filename: 'hello.ts' } })
    expect(wrapper.find('button.sg-code-block-copy').exists()).toBe(false)
    expect(wrapper.find('.sg-code-block-filename').text()).toBe('hello.ts')
  })

  it('renders the scrollable code region with an accessible name, LTR content and keyboard focus', () => {
    const wrapper = mountBlock()
    const region = wrapper.find('.sg-code-block-scroll')
    expect(region.attributes('role')).toBe('region')
    expect(region.attributes('aria-label')).toBe('Code block')
    expect(region.attributes('tabindex')).toBe('0')
    expect(region.attributes('dir')).toBe('ltr')
  })

  it('supports a custom ariaLabel', () => {
    const wrapper = mountBlock({ props: { ariaLabel: 'Install command' } })
    expect(wrapper.find('.sg-code-block-scroll').attributes('aria-label')).toBe('Install command')
  })

  it('wraps lines and drops the tab stop when wrap is true', () => {
    const wrapper = mountBlock({ props: { wrap: true } })
    expect(wrapper.classes()).toContain('sg-code-block--wrap')
    expect(wrapper.find('.sg-code-block-scroll').attributes('tabindex')).toBeUndefined()
  })

  it('keeps the tab stop when wrap is combined with maxHeight for vertical scrolling', () => {
    const wrapper = mountBlock({ props: { wrap: true, maxHeight: '12rem' } })
    expect(wrapper.find('.sg-code-block-scroll').attributes('tabindex')).toBe('0')
  })

  it('applies maxHeight to the scroll container', () => {
    const wrapper = mountBlock({ props: { maxHeight: '12rem' } })
    const region = wrapper.find<HTMLElement>('.sg-code-block-scroll')
    expect(region.element.style.maxHeight).toBe('12rem')
  })

  it('renders custom header and action slots', () => {
    const wrapper = mountBlock({
      props: { filename: 'hello.ts', language: 'ts' },
      slots: {
        header: (slotProps: { filename?: string; language?: string }) =>
          h('span', { class: 'custom-header' }, `${slotProps.filename}:${slotProps.language}`),
        actions: () => h('button', { type: 'button', class: 'extra-action' }, 'Wrap'),
      },
    })
    expect(wrapper.find('.custom-header').text()).toBe('hello.ts:ts')
    expect(wrapper.find('.sg-code-block-filename').exists()).toBe(false)
    expect(wrapper.find('.sg-code-block-language').exists()).toBe(false)
    expect(wrapper.find('.extra-action').exists()).toBe(true)
    expect(wrapper.find('button.sg-code-block-copy').exists()).toBe(true)
  })

  it('renders the actions slot without the copy button when copyable is false', () => {
    const wrapper = mountBlock({
      props: { copyable: false },
      slots: { actions: () => h('span', { class: 'extra-action' }, 'Extra') },
    })
    expect(wrapper.find('.extra-action').exists()).toBe(true)
    expect(wrapper.find('.sg-code-block-header').exists()).toBe(true)
    expect(wrapper.find('button.sg-code-block-copy').exists()).toBe(false)
  })
})

describe('SgCodeBlock copy behaviour', () => {
  it('copies the raw code, announces success in a polite live region and resets after 2 s', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboard(writeText)
    const wrapper = mountBlock({ props: { code: 'a\nb\n' } })

    const live = wrapper.find('[role="status"]')
    expect(live.attributes('aria-live')).toBe('polite')
    expect(statusText(wrapper)).toBe('')

    await clickCopy(wrapper)

    expect(writeText).toHaveBeenCalledWith('a\nb\n')
    expect(wrapper.emitted('copy')).toEqual([['a\nb\n']])
    expect(statusText(wrapper)).toBe('Code copied')
    expect(wrapper.find('.sg-code-block-copy').attributes('data-state')).toBe('copied')

    vi.advanceTimersByTime(1999)
    expect(statusText(wrapper)).toBe('Code copied')

    vi.advanceTimersByTime(1)
    await flushPromises()
    expect(statusText(wrapper)).toBe('')
    expect(wrapper.find('.sg-code-block-copy').attributes('data-state')).toBe('idle')
  })

  it('restarts the reset timer on repeated copies', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboard(writeText)
    const wrapper = mountBlock()

    await clickCopy(wrapper)
    vi.advanceTimersByTime(1000)
    await clickCopy(wrapper)
    expect(wrapper.emitted('copy')).toHaveLength(2)

    vi.advanceTimersByTime(1000)
    expect(statusText(wrapper)).toBe('Code copied')

    vi.advanceTimersByTime(1000)
    await flushPromises()
    expect(statusText(wrapper)).toBe('')
  })

  it('reports a copy failure in the live region without emitting copy', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    setClipboard(writeText)
    setExecCommand(undefined)
    const wrapper = mountBlock()

    await clickCopy(wrapper)

    expect(wrapper.emitted('copy')).toBeUndefined()
    expect(statusText(wrapper)).toBe('Unable to copy code')
    expect(wrapper.find('.sg-code-block-copy').attributes('data-state')).toBe('error')

    vi.advanceTimersByTime(2000)
    await flushPromises()
    expect(statusText(wrapper)).toBe('')
  })

  it('falls back to execCommand when navigator.clipboard is unavailable', async () => {
    setClipboard(undefined)
    const execCommand = vi.fn(() => true)
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
      writable: true,
    })
    const wrapper = mountBlock({ props: { code: 'fallback\ncode' } })

    await clickCopy(wrapper)

    expect(execCommand).toHaveBeenCalledWith('copy')
    expect(wrapper.emitted('copy')).toEqual([['fallback\ncode']])
    expect(statusText(wrapper)).toBe('Code copied')
    expect(document.querySelector('textarea')).toBeNull()
  })

  it('falls back to execCommand when the Clipboard API rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('insecure context'))
    setClipboard(writeText)
    const execCommand = vi.fn(() => true)
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
      writable: true,
    })
    const wrapper = mountBlock()

    await clickCopy(wrapper)

    expect(writeText).toHaveBeenCalledWith(CODE)
    expect(execCommand).toHaveBeenCalledWith('copy')
    expect(statusText(wrapper)).toBe('Code copied')
  })

  it('reports a failure when both the Clipboard API and execCommand fail', async () => {
    setClipboard(undefined)
    const execCommand = vi.fn(() => false)
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
      writable: true,
    })
    const wrapper = mountBlock()

    await clickCopy(wrapper)

    expect(execCommand).toHaveBeenCalledWith('copy')
    expect(wrapper.emitted('copy')).toBeUndefined()
    expect(statusText(wrapper)).toBe('Unable to copy code')
    expect(wrapper.find('.sg-code-block-copy').attributes('data-state')).toBe('error')
  })

  it('clears the reset timer on unmount', async () => {
    vi.useFakeTimers()
    setClipboard(vi.fn().mockResolvedValue(undefined))
    const wrapper = mountBlock()

    await clickCopy(wrapper)
    expect(vi.getTimerCount()).toBe(1)

    wrapper.unmount()
    wrappers.splice(wrappers.indexOf(wrapper), 1)
    expect(vi.getTimerCount()).toBe(0)
    expect(() => vi.advanceTimersByTime(2000)).not.toThrow()
  })
})

describe('SgCodeBlock labels', () => {
  it('uses injected localized labels for the region, button and live region', async () => {
    setClipboard(vi.fn().mockResolvedValue(undefined))
    const wrapper = mountBlock({
      labels: mergeLabels({
        codeBlock: 'Bloc de code',
        copy: 'Copier le code',
        copied: 'Code copié',
        copyError: 'Impossible de copier le code',
      }),
    })

    expect(wrapper.find('.sg-code-block-scroll').attributes('aria-label')).toBe('Bloc de code')
    expect(wrapper.find('button.sg-code-block-copy').attributes('aria-label')).toBe(
      'Copier le code',
    )

    await clickCopy(wrapper)
    expect(statusText(wrapper)).toBe('Code copié')
  })

  it('exposes default labels, overrides and runtime propagation', () => {
    expect(ExportedCodeBlock).toBe(SgCodeBlock)
    expect(ExportedLabels.codeBlock).toBe('Code block')
    expect(DEFAULT_LABELS.copy).toBe('Copy code')
    expect(DEFAULT_LABELS.copied).toBe('Code copied')
    expect(DEFAULT_LABELS.copyError).toBe('Unable to copy code')
    expect(mergeLabels({ copy: 'Copier' }).copy).toBe('Copier')
    expect(mergeLabels({ copy: 'Copier' }).copied).toBe('Code copied')

    const runtime = createSoftGlass({
      root: document.createElement('div'),
      storage: null,
      labels: { codeBlock: 'Bloc de code', copied: 'Code copié' },
    })
    expect(runtime.labels.codeBlock).toBe('Bloc de code')
    expect(runtime.labels.copied).toBe('Code copié')
    expect(runtime.labels.copy).toBe('Copy code')
    runtime.dispose()

    const index = readFileSync(join(process.cwd(), 'src/index.ts'), 'utf8')
    expect(index).toContain('CodeBlockProps')
    expect(index).toContain('CodeBlockLabels')
    expect(index).toContain('SgCodeBlock')
  })
})

describe('SgCodeBlock theme guardrails', () => {
  it('uses only Soft Glass tokens, logical properties and preference media queries', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/SgCodeBlock.vue'), 'utf8')
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(source).not.toMatch(/\brgba?\(/)
    expect(source).not.toMatch(/\b[1-9]\d*(?:\.\d+)?(?:ms|s)\b/)
    expect(source).not.toMatch(/border-radius:\s*\d/)
    expect(source).not.toMatch(/(?:padding|gap|inline-size|max-inline-size)[^;]*\b\d+px\b/)
    expect(source).toContain('prefers-reduced-motion')
    expect(source).toContain('prefers-reduced-transparency')
    expect(source).toContain('sg-reduce-transparency')
    expect(source).toContain('forced-colors')
    expect(source).toContain('var(--sg-well)')
    expect(source).toContain('var(--sg-solid)')
    expect(source).toContain('var(--rule)')
    expect(source).toContain('var(--f-mono)')
    expect(source).toContain('var(--sg-option-px)')
    expect(source).toContain('var(--sg-option-py)')
    expect(source).toContain('padding-inline')
    expect(source).toContain('margin-inline-start')
    expect(source).toContain('inset-inline-start')
    expect(source).toContain('text-align: end')
    expect(source).toContain('dir="ltr"')
    expect(source).toContain('role="status"')
    expect(source).toContain('aria-live="polite"')
    expect(source).toContain('aria-hidden="true"')
  })
})
