// Unas Glass: material catalogue ↔ stylesheet sync, legibility over the documented grounds, SgSurface/SgCard.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { AA_TEXT, contrastRatio, flatten } from '../contrast'
import { GLASS_DEPTHS, GLASS_MATERIALS } from '../glass'
import SgCard from '../components/SgCard.vue'
import SgSurface from '../components/SgSurface.vue'

const glass = readFileSync(join(process.cwd(), 'src/styles/glass.css'), 'utf8')
const tokens = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8')

function block(css: string, selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  if (start < 0) throw new Error(`Missing block: ${selector}`)
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start))
  return Object.fromEntries(
    [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]),
  )
}

const lightTokens = block(tokens, ':root')
const darkTokens = { ...lightTokens, ...block(tokens, ':root.unas-dark') }
const lightGlass = block(glass, ':root')
const darkGlass = {
  ...lightGlass,
  ...block(glass, ":root.unas-dark,\n.unas-dark,\n[data-theme='dark']:not(:root)"),
}
const PROPS = ['tint', 'blur', 'saturate', 'brightness', 'sheen', 'rim', 'rim-shade', 'edge']

describe('material catalogue', () => {
  it.each(GLASS_MATERIALS.map((m) => m.name))('%s defines every material token', (name) => {
    for (const prop of PROPS) expect(lightGlass).toHaveProperty(`--glass-${name}-${prop}`)
  })

  it.each(GLASS_MATERIALS.filter((m) => m.name !== 'soft').map((m) => m.name))(
    '%s has a modifier class (soft is the base rule)',
    (name) => expect(glass).toContain(`.sg-mat--${name} {`),
  )

  it('documents the six optical depths and defines their shadows in both themes', () => {
    expect(GLASS_DEPTHS.map((d) => d.depth)).toEqual([0, 1, 2, 3, 4, 5])
    for (const { depth } of GLASS_DEPTHS) {
      expect(lightGlass).toHaveProperty(`--depth-${depth}`)
      expect(glass).toContain(`.sg-depth-${depth} {`)
    }
    for (const depth of [1, 2, 3, 4, 5]) expect(darkGlass).toHaveProperty(`--depth-${depth}`)
  })

  it('covers reduced transparency, high contrast, forced colours, print and no-backdrop-filter fallbacks', () => {
    expect(glass).toContain(':root.sg-reduce-transparency .sg-mat {')
    expect(glass).toContain(':root.sg-high-contrast .sg-mat')
    expect(glass).toContain('@media (forced-colors: active)')
    expect(glass).toContain('@media print')
    expect(glass).toContain('@supports not ((backdrop-filter: blur(1px))')
    expect(glass).toMatch(/:root\.sg-motion-static \.sg-mat--liquid/)
  })
})

describe('legibility over the documented ground (tint composited, blur ignored = worst case)', () => {
  const resolve = (value: string, t: Record<string, string>) =>
    value.startsWith('var(') ? t[value.slice(4, -1).split(',')[0]!.trim()]! : value

  it.each(['soft', 'frosted', 'crystal', 'solid'])(
    '%s keeps --ink-2 ≥ 4.5:1 in light and dark',
    (name) => {
      for (const [g, t] of [
        [lightGlass, lightTokens],
        [darkGlass, darkTokens],
      ] as const) {
        const tint = resolve(g[`--glass-${name}-tint`]!, t)
        const surface = flatten([t['--ground']!, tint])
        expect(contrastRatio(t['--ink-2']!, surface)).toBeGreaterThanOrEqual(AA_TEXT)
      }
    },
  )

  it('smoked glass is a dark island: its light text stays legible over the light ground', () => {
    const smoked = block(glass, '.sg-mat--smoked')
    const surface = flatten([lightTokens['--ground']!, lightGlass['--glass-smoked-tint']!])
    expect(contrastRatio(smoked['--ink']!, surface)).toBeGreaterThanOrEqual(AA_TEXT)
    expect(contrastRatio(smoked['--ink-2']!, surface)).toBeGreaterThanOrEqual(AA_TEXT)
    expect(contrastRatio(smoked['--ink-3']!, surface)).toBeGreaterThanOrEqual(AA_TEXT)
  })
})

describe('nested surfaces inside dark scopes', () => {
  // A var() inside a custom property resolves where it is declared: material tokens that reference semantic
  // tokens must be re-declared in every dark scope, or a solid card inside smoked glass renders light-on-light.
  const VAR_BASED = [
    '--glass-solid-tint',
    '--glass-solid-edge',
    '--glass-soft-edge',
    '--glass-frosted-edge',
  ]

  it('re-declares var()-based material tokens in the scoped dark block and in smoked glass', () => {
    const smoked = block(glass, '.sg-mat--smoked')
    for (const token of VAR_BASED) {
      expect(darkGlass).toHaveProperty(token)
      expect(smoked).toHaveProperty(token)
    }
  })

  it('smoked glass receives the full dark semantic palette from the token sheet', () => {
    expect(tokens).toMatch(
      /\.unas-dark,\s*\[data-theme='dark'\]:not\(:root\),\s*\.sg-mat--smoked \{/,
    )
  })

  it('a solid surface nested in smoked glass keeps light text legible', () => {
    const scopedDark = block(
      tokens,
      ".unas-dark,\n[data-theme='dark']:not(:root),\n.sg-mat--smoked",
    )
    const nestedSolid = flatten([
      lightTokens['--ground']!,
      lightGlass['--glass-smoked-tint']!,
      scopedDark['--sg-solid']!,
    ])
    const smoked = block(glass, '.sg-mat--smoked')
    expect(contrastRatio(smoked['--ink-2']!, nestedSolid)).toBeGreaterThanOrEqual(AA_TEXT)
  })
})

describe('SgSurface', () => {
  it('keeps legacy class names and maps legacy materials onto the material system', () => {
    const legacy = mount(SgSurface, { props: { material: 'glass' } })
    expect(legacy.classes()).toEqual(
      expect.arrayContaining(['sg-surface', 'sg-glass', 'sg-mat', 'sg-mat--soft', 'sg-depth-2']),
    )
    const strong = mount(SgSurface, { props: { material: 'glass-strong' } })
    expect(strong.classes()).toEqual(
      expect.arrayContaining(['sg-glass-strong', 'sg-mat--frosted', 'sg-depth-4']),
    )
  })

  it('renders the recessed well without glass layers', () => {
    const well = mount(SgSurface, { props: { material: 'well' } })
    expect(well.classes()).toContain('sg-well')
    expect(well.classes()).not.toContain('sg-mat')
  })

  it.each(GLASS_MATERIALS)(
    '$name uses its default depth unless one is given',
    ({ name, depth }) => {
      expect(mount(SgSurface, { props: { material: name } }).classes()).toContain(
        `sg-depth-${depth}`,
      )
      expect(mount(SgSurface, { props: { material: name, depth: 5 } }).classes()).toContain(
        'sg-depth-5',
      )
    },
  )

  it('adds behaviour modifiers only when requested', () => {
    const plain = mount(SgSurface, { props: { material: 'crystal' } }).classes()
    expect(plain.some((c) => /reactive|liquid|interactive|grain/.test(c))).toBe(false)
    const all = mount(SgSurface, {
      props: { material: 'crystal', reactive: true, liquid: true, interactive: true, grain: true },
    }).classes()
    expect(all).toEqual(
      expect.arrayContaining([
        'sg-mat--reactive',
        'sg-mat--liquid',
        'sg-mat--interactive',
        'sg-mat--grain',
      ]),
    )
  })

  it('drives the pointer light only for reactive surfaces and stops after unmount', async () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener() {},
      removeEventListener() {},
    }))
    document.documentElement.className = 'sg-motion-subtle'
    const enter = () => new PointerEvent('pointerenter', { pointerType: 'mouse' })
    const plain = mount(SgSurface, { props: { material: 'soft' } })
    await plain.vm.$nextTick()
    plain.element.dispatchEvent(enter())
    expect((plain.element as HTMLElement).style.getPropertyValue('--glass-hover')).toBe('')
    const reactive = mount(SgSurface, { props: { material: 'soft', reactive: true } })
    await reactive.vm.$nextTick()
    const el = reactive.element as HTMLElement
    el.dispatchEvent(enter())
    expect(el.style.getPropertyValue('--glass-hover')).toBe('1')
    reactive.unmount()
    el.dispatchEvent(enter())
    expect(el.style.getPropertyValue('--glass-hover')).toBe('')
    document.documentElement.className = ''
    vi.unstubAllGlobals()
  })
})

describe('SgCard', () => {
  it('labels the card by its title and renders the requested heading level', () => {
    const wrapper = mount(SgCard, { props: { title: 'Throughput', headingLevel: 2 } })
    const heading = wrapper.get('h2')
    expect(wrapper.attributes('aria-labelledby')).toBe(heading.attributes('id'))
  })

  it('uses a single real link for navigation cards, with actions outside it', () => {
    const wrapper = mount(SgCard, {
      props: { title: 'Billing', href: '/billing' },
      slots: { actions: '<button type="button">Pin</button>' },
    })
    const links = wrapper.findAll('a')
    expect(links).toHaveLength(1)
    expect(links[0]!.attributes('href')).toBe('/billing')
    expect(links[0]!.find('button').exists()).toBe(false)
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['sg-card--link', 'sg-mat--interactive', 'sg-mat--reactive']),
    )
  })

  it('omits empty regions', () => {
    const wrapper = mount(SgCard, { slots: { default: 'Body' } })
    expect(wrapper.find('header').exists()).toBe(false)
    expect(wrapper.find('footer').exists()).toBe(false)
    expect(wrapper.text()).toBe('Body')
  })
})
