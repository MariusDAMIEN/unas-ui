import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import SgFact from '../components/SgFact.vue'
import SgSplitView from '../components/SgSplitView.vue'

const root = process.cwd()
const componentsDir = join(root, 'src/components')
const stylesDir = join(root, 'src/styles')

interface StyleSource {
  file: string
  css: string
}

function componentStyle(file: string): string {
  const source = readFileSync(join(componentsDir, file), 'utf8')
  return [...source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)]
    .map((match) => match[1] ?? '')
    .join('\n')
}

function styleSources(): StyleSource[] {
  const components = readdirSync(componentsDir)
    .filter((file) => file.endsWith('.vue'))
    .sort()
    .map((file) => ({ file: `src/components/${file}`, css: componentStyle(file) }))
  const sheets = readdirSync(stylesDir)
    .filter((file) => file.endsWith('.css'))
    .sort()
    .map((file) => ({
      file: `src/styles/${file}`,
      css: readFileSync(join(stylesDir, file), 'utf8'),
    }))
  return [...components, ...sheets]
}

// Blank out comments without changing line numbers, so reported line numbers stay accurate.
function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
}

function lineAt(source: string, index: number): number {
  return source.slice(0, index).split('\n').length
}

const PHYSICAL_DECLARATIONS: { label: string; pattern: RegExp }[] = [
  { label: 'text-align left/right', pattern: /\btext-align\s*:\s*(?:left|right)\b/g },
  { label: 'float left/right', pattern: /\bfloat\s*:\s*(?:left|right)\b/g },
  { label: 'margin-left/right', pattern: /\bmargin-(?:left|right)\s*:/g },
  { label: 'border-left/right', pattern: /\bborder-(?:left|right)\s*:/g },
]

// `padding-left`/`padding-right` are only tolerated for physical `env(safe-area-inset-*)`
// values, applied after the logical `padding-inline` declaration so the insets map to the
// matching physical edge in both directions (SgAppFrame.vue `.frame-bar` / `.frame-page`).
const PHYSICAL_PADDING = /\bpadding-(left|right)\s*:\s*([^;{}]+)/g

// Physical left/right offsets are only tolerated for viewport-centred elements (`left: 50%`,
// `right: 50%` paired with `translateX(-50%)`). Documented exceptions:
// - SgTimeline.vue: centered marker dot (`left: 50%`).
// - SgFact.vue: centered tooltip bubble (`left: 50%`).
// - base.css: centered skip link (`left: 50%`).
const PHYSICAL_OFFSET = /(?<![-\w])(left|right)\s*:\s*([^;{}]+)/g

describe('RTL static guards', () => {
  it('does not use physical direction properties in component styles or stylesheets', () => {
    const violations: string[] = []
    for (const { file, css } of styleSources()) {
      const cleaned = stripComments(css)
      for (const { label, pattern } of PHYSICAL_DECLARATIONS) {
        for (const match of cleaned.matchAll(pattern)) {
          violations.push(`${file}:${lineAt(cleaned, match.index)} ${label}: ${match[0].trim()}`)
        }
      }
      for (const match of cleaned.matchAll(PHYSICAL_PADDING)) {
        const value = (match[2] ?? '').trim()
        if (/env\(\s*safe-area-inset-(?:left|right)\b/.test(value)) continue
        violations.push(`${file}:${lineAt(cleaned, match.index)} padding-${match[1]}: ${value}`)
      }
      for (const match of cleaned.matchAll(PHYSICAL_OFFSET)) {
        const value = (match[2] ?? '').trim()
        if (value === '50%') continue
        violations.push(
          `${file}:${lineAt(cleaned, match.index)} physical ${match[1]} offset (${value})`,
        )
      }
    }
    expect(violations).toEqual([])
  })

  it('uses logical properties for alignment and spacing in RTL-sensitive components', () => {
    expect(componentStyle('SgNavRail.vue')).toMatch(/\.it\s*\{[^}]*text-align:\s*start/)
    expect(componentStyle('SgNavRail.vue')).toMatch(
      /\.it-sm\s*\{[^}]*padding-inline-start\s*:\s*var\(--s4\)/,
    )
    expect(componentStyle('SgStepper.vue')).toMatch(/text-align:\s*start/)
    expect(componentStyle('SgSpaceButton.vue')).toMatch(/text-align:\s*start/)
    expect(componentStyle('SgFact.vue')).toMatch(/margin-inline-end:\s*3px/)
    expect(componentStyle('SgFact.vue')).toMatch(/margin-inline-start:\s*6px/)
  })

  it('applies physical safe-area insets on the matching edges after the logical padding', () => {
    const appFrame = componentStyle('SgAppFrame.vue')
    for (const selector of ['.frame-bar', '.frame-page']) {
      const rules = [
        ...appFrame.matchAll(new RegExp(`${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`, 'g')),
      ]
        .map((match) => match[1] ?? '')
        .filter((body) => /padding-inline\s*:\s*var\(--s4\)/.test(body))
      expect(rules.length, `${selector} must keep the logical padding-inline`).toBe(1)
      const body = rules[0] ?? ''
      const inlineIndex = body.search(/padding-inline\s*:\s*var\(--s4\)/)
      const leftIndex = body.search(
        /padding-left\s*:\s*max\(\s*var\(--s4\)\s*,\s*env\(safe-area-inset-left\s*,\s*0px\)\s*\)/,
      )
      const rightIndex = body.search(
        /padding-right\s*:\s*max\(\s*var\(--s4\)\s*,\s*env\(safe-area-inset-right\s*,\s*0px\)\s*\)/,
      )
      expect(
        leftIndex,
        `${selector} must declare padding-left with env(safe-area-inset-left)`,
      ).toBeGreaterThan(inlineIndex)
      expect(
        rightIndex,
        `${selector} must declare padding-right with env(safe-area-inset-right)`,
      ).toBeGreaterThan(inlineIndex)
    }
  })
})

describe('RTL drawer rules', () => {
  const appFrame = componentStyle('SgAppFrame.vue')

  it('anchors the mobile drawer to the inline-start edge', () => {
    const rule = appFrame.match(/\.frame-nav\s*\{([^}]*)\}/)
    expect(rule).not.toBeNull()
    expect(rule?.[1]).toMatch(/inset-inline-start\s*:\s*0/)
  })

  it('closes the drawer off the inline-start edge and mirrors the closing translation in RTL', () => {
    const baseRule = appFrame.match(/\.frame-nav\s*\{([^}]*)\}/)
    expect(baseRule?.[1]).toMatch(/transform:\s*translateX\(calc\(-100%\s*-\s*24px\)\)/)

    const rtlRule = appFrame.match(
      /(?:\[dir=['"]?rtl['"]?\]\s+\.frame-nav|\.frame-nav:(?:dir\(rtl\)|\[dir=['"]?rtl['"]?\]))\s*\{([^}]*)\}/,
    )
    expect(rtlRule, 'missing [dir="rtl"] / :dir(rtl) closing rule for .frame-nav').not.toBeNull()
    expect(rtlRule?.[1]).toMatch(/transform:\s*translateX\(calc\(100%\s*\+\s*24px\)\)/)

    const openRule = appFrame.match(/\.frame-nav\.open\s*\{([^}]*)\}/)
    expect(openRule?.[1]).toMatch(/transform:\s*none/)
  })

  it('places collapsed NavRail badges at the inline-end corner with a mirrored RTL transform', () => {
    const navRail = componentStyle('SgNavRail.vue')
    const countRule = navRail.match(/\.sg-rail\.is-collapsed \.it-count\s*\{([^}]*)\}/)
    expect(countRule?.[1]).toMatch(/inset-inline-start\s*:/)

    const rtlCount = navRail.match(
      /(?:\[dir=['"]?rtl['"]?\]\s+\.sg-rail\.is-collapsed \.it-count|\.sg-rail\.is-collapsed \.it-count:(?:dir\(rtl\)|\[dir=['"]?rtl['"]?\]))\s*\{([^}]*)\}/,
    )
    expect(rtlCount, 'missing RTL transform rule for the collapsed count badge').not.toBeNull()
    expect(rtlCount?.[1]).toMatch(/transform:\s*translate\(50%,\s*-50%\)/)
  })
})

const wrappers: VueWrapper[] = []

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  document.body.innerHTML = ''
})

function createRtlContainer(): HTMLElement {
  const container = document.createElement('div')
  container.setAttribute('dir', 'rtl')
  document.body.appendChild(container)
  return container
}

describe('RTL behaviour', () => {
  it('renders SgFact status glyphs in logical order inside a dir="rtl" container', () => {
    const container = createRtlContainer()
    const wrapper = mount(SgFact, {
      props: { value: '45', status: 'hypothesis', source: 'Estimate' },
      attachTo: container,
    })
    wrappers.push(wrapper)

    expect(wrapper.element.closest('[dir]')?.getAttribute('dir')).toBe('rtl')
    const approx = wrapper.find('.approx').element
    const value = wrapper.find('.v').element
    expect(approx.compareDocumentPosition(value) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('keeps the SgFact tooltip inside the viewport in RTL', async () => {
    const original = HTMLElement.prototype.getBoundingClientRect
    // Simulate a bubble overflowing the right viewport edge (window.innerWidth = 1024 in jsdom).
    HTMLElement.prototype.getBoundingClientRect = function () {
      return {
        left: 900,
        right: 1040,
        top: 120,
        bottom: 160,
        width: 140,
        height: 40,
        x: 900,
        y: 120,
        toJSON: () => ({}),
      } as DOMRect
    }
    try {
      const container = createRtlContainer()
      const wrapper = mount(SgFact, {
        props: { value: '45', status: 'toverify', source: 'Manual entry' },
        attachTo: container,
      })
      wrappers.push(wrapper)

      await wrapper.find('button').trigger('focus')
      await flushPromises()

      const tip = wrapper.find<HTMLElement>('[data-sg-fact-tip]')
      expect(tip.exists()).toBe(true)
      expect(tip.attributes('data-placed')).toBe('true')
      // 1024 - 8 - 1040 = -24 px, shifting the bubble back inside the inline-end edge.
      expect(tip.element.style.getPropertyValue('--tip-shift')).toBe('-24px')
      expect(wrapper.find('.flag').exists()).toBe(true)
    } finally {
      HTMLElement.prototype.getBoundingClientRect = original
    }
  })

  it('keeps SgSplitView RTL keyboard handling intact', async () => {
    const container = createRtlContainer()
    const wrapper = mount(SgSplitView, {
      props: { modelValue: 50 },
      slots: { start: '<p>Start</p>', end: '<p>End</p>' },
      attachTo: container,
    })
    wrappers.push(wrapper)
    await flushPromises()

    expect(wrapper.attributes('data-rtl')).toBe('true')
    const handle = wrapper.find<HTMLElement>('[role="separator"]')
    expect(handle.exists()).toBe(true)

    handle.element.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }),
    )
    await flushPromises()
    expect(handle.attributes('aria-valuenow')).toBe('55')

    handle.element.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    )
    await flushPromises()
    expect(handle.attributes('aria-valuenow')).toBe('50')
  })
})
