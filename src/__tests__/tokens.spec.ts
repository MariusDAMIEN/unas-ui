// Token guardrails: text contrast on solid backgrounds and coverage of accessibility preferences.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { AA_LARGE, AA_TEXT, contrastRatio, flatten, parseColor } from '../contrast'
import { PALETTES } from '../palette'

// Read from disk: Vitest replaces CSS imports. Root: repository root (vitest.config.ts).
const css = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8')

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  if (start < 0) throw new Error(`Missing block: ${selector}`)
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start))
  return Object.fromEntries(
    [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]),
  )
}

const light = block(':root')
const dark = { ...light, ...block(':root.unas-dark') }
const TEXT = ['--ink', '--ink-2', '--ink-3', '--now', '--attn', '--fault', '--success', '--info']

describe.each([
  ['light', light],
  ['dark', dark],
])('thème %s', (_, t) => {
  it.each(TEXT)('%s reaches 4.5:1 on the ground and solid surface', (token) => {
    expect(contrastRatio(t[token]!, t['--ground']!)).toBeGreaterThanOrEqual(AA_TEXT)
    expect(
      contrastRatio(t[token]!, flatten([t['--ground']!, t['--sg-solid']!])),
    ).toBeGreaterThanOrEqual(AA_TEXT)
  })
})

describe.each([
  ['light', light],
  ['dark', dark],
])('stateful control border, %s theme', (_, t) => {
  it.each(['--sg-control-border', '--sg-control-border-hover'])(
    '%s reaches 3:1 on the ground and solid surface',
    (token) => {
      for (const bg of [t['--ground']!, flatten([t['--ground']!, t['--sg-solid']!])]) {
        const base = typeof bg === 'string' ? parseColor(bg) : bg
        expect(contrastRatio(t[token]!, base)).toBeGreaterThanOrEqual(3)
      }
    },
  )
})

describe('primitive palette sync', () => {
  it('mirrors every palette entry from src/palette.ts as a CSS custom property', () => {
    for (const [name, scale] of Object.entries(PALETTES)) {
      for (const [step, value] of Object.entries(scale)) {
        expect(light[`--${name}-${step}`], `--${name}-${step}`).toBe(value)
      }
    }
  })
})

describe.each([
  ['light', light],
  ['dark', dark],
])('semantic status and field tokens, %s theme', (_, t) => {
  it.each(['--success', '--info'])(
    '%s reaches 4.5:1 on its wash and on solid surfaces',
    (token) => {
      const wash = flatten([
        t['--ground']!,
        t['--sg-solid']!,
        t[token.replace('--', '--') + '-wash']!,
      ])
      const solid = flatten([t['--ground']!, t['--sg-solid']!])
      expect(contrastRatio(t[token]!, wash)).toBeGreaterThanOrEqual(AA_TEXT)
      expect(contrastRatio(t[token]!, solid)).toBeGreaterThanOrEqual(AA_TEXT)
    },
  )

  it('renders text on the attention mark at 4.5:1', () => {
    expect(contrastRatio(t['--on-attn-mark']!, t['--attn-mark']!)).toBeGreaterThanOrEqual(AA_TEXT)
  })

  it.each(['--sg-field-border', '--sg-field-border-hover'])(
    '%s reaches 3:1 on ground and solid surfaces',
    (token) => {
      const solid = flatten([t['--ground']!, t['--sg-solid']!])
      for (const bg of [t['--ground']!, solid]) {
        expect(contrastRatio(t[token]!, bg)).toBeGreaterThanOrEqual(AA_LARGE)
      }
    },
  )

  it.each(['--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5', '--chart-6'])(
    '%s reaches 3:1 on the ground',
    (token) => {
      expect(contrastRatio(t[token]!, t['--ground']!)).toBeGreaterThanOrEqual(AA_LARGE)
    },
  )
})

describe('density levels', () => {
  const standard = block(':root')
  const compact = { ...standard, ...block(':root.sg-density-compact') }
  const comfortable = { ...standard, ...block(':root.sg-density-comfortable') }

  it('scales controls, rows and navigation without changing text sizes', () => {
    expect(parseFloat(compact['--sg-control-py']!)).toBeLessThan(
      parseFloat(standard['--sg-control-py']!),
    )
    expect(parseFloat(comfortable['--sg-control-py']!)).toBeGreaterThan(
      parseFloat(standard['--sg-control-py']!),
    )
    expect(parseFloat(compact['--sg-nav-item-h']!)).toBeLessThan(
      parseFloat(comfortable['--sg-nav-item-h']!),
    )
    expect(compact['--t-m']).toBe(standard['--t-m'])
    expect(parseFloat(comfortable['--row']!)).toBeGreaterThan(parseFloat(standard['--row']!))
  })
})

describe('reduce transparency', () => {
  const SURFACES = [
    '--sg-glass',
    '--sg-glass-strong',
    '--sg-solid',
    '--sg-overlay',
    '--sg-overlay-modal',
    '--sg-overlay-toast',
    '--sg-field',
  ]
  it.each([
    [':root.sg-reduce-transparency', block(':root.sg-reduce-transparency')],
    [':root.unas-dark.sg-reduce-transparency', block(':root.unas-dark.sg-reduce-transparency')],
  ])('%s makes every surface truly opaque', (_, overrides) => {
    for (const s of SURFACES) expect(parseColor(overrides[s]!).a).toBe(1)
  })
  it('removes every blur', () => {
    const o = block(':root.sg-reduce-transparency')
    expect(o['--sg-blur']).toBe('0px')
    expect(o['--sg-solid-blur']).toBe('0px')
  })
})

describe('reduce motion', () => {
  it('sets every duration to zero, PrimeVue included', () => {
    const o = block(':root.sg-reduce-motion')
    for (const d of ['--m-fast', '--m-base', '--m-slow', '--m-pv', '--m-ambient'])
      expect(o[d]).toBe('0s')
  })
})

describe('layout tokens', () => {
  it('defines a collapsed rail width smaller than the full rail', () => {
    const collapsed = light['--sg-rail-collapsed-w']
    expect(collapsed).toMatch(/^\d+(\.\d+)?px$/)
    expect(parseFloat(collapsed!)).toBeGreaterThan(0)
    expect(parseFloat(collapsed!)).toBeLessThan(parseFloat(light['--plan-w']!))
  })
})

describe.each([
  ['light', light],
  ['dark', dark],
])('stepper state tokens, %s theme', (_, t) => {
  it.each(['--ink', '--now', '--fault'])(
    '%s marker text reaches 4.5:1 on its filled marker',
    (fill) => {
      expect(contrastRatio(t['--on-ink']!, t[fill]!)).toBeGreaterThanOrEqual(AA_TEXT)
    },
  )

  it.each(['--sg-control-border', '--now'])(
    '%s connector reaches 3:1 on the ground and solid surface',
    (token) => {
      expect(contrastRatio(t[token]!, t['--ground']!)).toBeGreaterThanOrEqual(AA_LARGE)
      expect(
        contrastRatio(t[token]!, flatten([t['--ground']!, t['--sg-solid']!])),
      ).toBeGreaterThanOrEqual(AA_LARGE)
    },
  )
})
