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

  it('uses theme-aware CSS tokens for focus rings', () => {
    type Ring = { focusRing: { color: string } }
    const preset = UnasSoftGlass as {
      semantic: Ring & {
        formField: Ring
        colorScheme: { light: Ring & { formField: Ring }; dark: Ring & { formField: Ring } }
      }
    }
    expect(preset.semantic.focusRing.color).toBe('var(--focus-ring)')
    expect(preset.semantic.formField.focusRing.color).toBe('var(--focus-ring)')
    expect(preset.semantic.colorScheme.dark.formField.focusRing.color).toBe('var(--focus-ring)')
  })

  it('maps form field borders and radii to design tokens', () => {
    expect(serialized).toContain('"borderColor":"var(--sg-field-border)"')
    expect(serialized).toContain('"hoverBorderColor":"var(--sg-field-border-hover)"')
    expect(serialized).toContain('"borderRadius":"var(--r-control)"')
    expect(serialized).toContain('"borderRadius":"var(--r-l)"')
  })

  it('uses rounded-square checkboxes distinct from circular radios and binds primary/accent tokens', () => {
    const components = (
      UnasSoftGlass as {
        components: {
          checkbox: { root: { borderRadius: string } }
          toggleswitch: unknown
          iconfield: { css: () => string }
          button: { css: () => string }
        }
      }
    ).components
    expect(components.checkbox.root.borderRadius).toBe('var(--r-xs)')
    expect(JSON.stringify(components.toggleswitch)).toContain('"checkedBackground":"var(--accent)"')
    expect(components.iconfield.css()).toContain('.p-iconfield>.p-inputtext{inline-size:100%')
    expect(components.button.css()).toContain('.p-button svg{flex-shrink:0}')
  })

  it('styles the expanded PrimeVue catalog with semantic tokens', () => {
    const components = (
      UnasSoftGlass as {
        components: {
          message: { colorScheme: { light: { info: unknown } } }
          tag: { colorScheme: { light: { success: unknown } } }
          tag_root: unknown
        }
      }
    ).components
    expect(JSON.stringify(components.message.colorScheme.light.info)).toContain(
      'color-mix(in srgb, var(--info) 10%, var(--sg-solid))',
    )
    expect(JSON.stringify(components.tag.colorScheme.light.success)).toContain('var(--success)')
    expect(serialized).toContain('"roundedBorderRadius":"var(--r-pill)"')
  })

  it('applies glass through component css keys, without a global rule', () => {
    expect(serialized).toContain('.p-dialog{backdrop-filter: blur(var(--sg-blur))')
    expect(serialized).not.toMatch(/(^|[^-\w])\*\s*\{/)
  })
})
