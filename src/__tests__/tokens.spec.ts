// Token guardrails: text contrast on solid backgrounds and coverage of accessibility preferences.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { AA_TEXT, contrastRatio, flatten, parseColor } from '../contrast'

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
const TEXT = ['--ink', '--ink-2', '--ink-3', '--now', '--attn', '--fault']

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

describe('reduce transparency', () => {
  const SURFACES = [
    '--sg-glass',
    '--sg-glass-strong',
    '--sg-solid',
    '--sg-overlay',
    '--sg-overlay-modal',
    '--sg-overlay-toast',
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
    for (const d of ['--m-fast', '--m-base', '--m-slow', '--m-pv']) expect(o[d]).toBe('0s')
  })
})
