// Guardrail: in Vue scoped CSS, `:global(.x) .y` compiles to `.x` alone — the descendant part is dropped and the
// declarations land on the ancestor (e.g. the document root). Write `.x .y` instead: the scope attribute attaches to
// the last compound selector, which is what is intended.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const dirs = ['src/components', 'stories/demos']
const files = dirs.flatMap((dir) =>
  readdirSync(join(process.cwd(), dir))
    .filter((f) => f.endsWith('.vue'))
    .map((f) => join(dir, f)),
)

describe('scoped CSS', () => {
  it.each(files)('%s never combines :global() with a descendant selector', (file) => {
    const css = readFileSync(join(process.cwd(), file), 'utf8').split('<style')[1] ?? ''
    expect(css).not.toMatch(/:global\([^)]*\)\s+[.#[\w]/)
  })
})
