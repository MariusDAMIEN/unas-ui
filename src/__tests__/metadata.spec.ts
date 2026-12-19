// The generated catalogue must cover every public component with its canonical import (regenerated in CI by
// `npm run metadata:check`, which also fails on stale content).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8')
const catalogue = JSON.parse(read('metadata/components.json')) as {
  version: string
  components: { name: string; import: string; description: string; props: { name: string }[] }[]
  foundations: { materials: { name: string }[]; motion: { profiles: string[] } }
}
const pkg = JSON.parse(read('package.json')) as { version: string }

const ENTRIES: [string, string][] = [
  ['src/index.ts', '@unas-ui/core'],
  ['src/charts.ts', '@unas-ui/core/charts'],
  ['src/ai.ts', '@unas-ui/core/ai'],
  ['src/effects.ts', '@unas-ui/core/effects'],
]

describe('AI metadata', () => {
  it('matches the package version', () => {
    expect(catalogue.version).toBe(pkg.version)
  })

  it.each(ENTRIES)('lists every component exported by %s', (file, importPath) => {
    const exported = [...read(file).matchAll(/export \{ default as (Sg\w+) \}/g)].map((m) => m[1]!)
    const entries = exported.map((name) => catalogue.components.find((c) => c.name === name))
    expect(entries.every(Boolean)).toBe(true)
    // Specialised entries win over the core re-export (canonical import).
    const expectedImport = importPath === '@unas-ui/core' ? "'@unas-ui/core" : `'${importPath}'`
    expect(entries.filter((e) => !e!.import.includes(expectedImport)).map((e) => e!.name)).toEqual(
      [],
    )
    expect(entries.filter((e) => e!.description.length <= 20).map((e) => e!.name)).toEqual([])
  })

  it('documents materials and motion profiles', () => {
    expect(catalogue.foundations.materials.map((m) => m.name)).toEqual([
      'soft',
      'frosted',
      'crystal',
      'smoked',
      'solid',
    ])
    expect(catalogue.foundations.motion.profiles).toContain('subtle')
  })

  it('llms.txt names every component and links the full reference', () => {
    const llms = read('llms.txt')
    for (const c of catalogue.components) expect(llms).toContain(`- ${c.name} (`)
    expect(llms).toContain('llms-full.txt')
    expect(read('llms-full.txt')).toContain('## Component API')
  })
})
