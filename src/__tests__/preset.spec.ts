import { describe, expect, it } from 'vitest'
import { UnasSoftGlass } from '../preset'

const serialized = JSON.stringify(UnasSoftGlass, (_, v) => (typeof v === 'function' ? v() : v))

describe('UnasSoftGlass preset', () => {
  it('reads overlay backgrounds and transition duration from CSS tokens', () => {
    expect(serialized).toContain('"transitionDuration":"var(--m-pv)"')
    expect(serialized).toContain('"background":"var(--sg-overlay-modal)"')
    expect(serialized).toContain('"background":"var(--sg-overlay-toast)"')
    expect(serialized).not.toMatch(/rgba\(250,249,245,0\.8/)
  })

  it('uses --ink-3 instead of hard-coded greys', () => {
    for (const grey of ['#66726b', '#69756e', '#9ba59e']) expect(serialized).not.toContain(grey)
  })

  it('reads checkbox borders from the state token, including focus', () => {
    const checkbox = JSON.stringify(
      (UnasSoftGlass as { components: { checkbox: unknown } }).components.checkbox,
    )
    expect(checkbox.match(/"borderColor":"var\(--sg-control-border\)"/g)).toHaveLength(2)
    expect(checkbox.match(/"focusBorderColor":"var\(--sg-control-border\)"/g)).toHaveLength(2)
  })

  it('lightens focus rings in dark mode', () => {
    type Ring = { focusRing: { color: string } }
    const dark = (
      UnasSoftGlass as { semantic: { colorScheme: { dark: Ring & { formField: Ring } } } }
    ).semantic.colorScheme.dark
    expect(dark.focusRing.color).toBe('{sage.300}')
    expect(dark.formField.focusRing.color).toBe('{sage.300}')
  })

  it('applies glass through component css keys, without a global rule', () => {
    expect(serialized).toContain('.p-dialog{backdrop-filter: blur(var(--sg-blur))')
    expect(serialized).not.toMatch(/(^|[^-\w])\*\s*\{/)
  })
})
