import { describe, expect, it } from 'vitest'
import { composite, contrastRatio, flatten, parseColor } from '../contrast'

describe('WCAG contrast', () => {
  it('parses hexadecimal and rgb() notations', () => {
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 })
    expect(parseColor('#29342e1f')).toEqual({ r: 41, g: 52, b: 46, a: 0x1f / 255 })
    expect(parseColor('rgba(250, 249, 245, 0.8)')).toEqual({ r: 250, g: 249, b: 245, a: 0.8 })
    expect(parseColor('rgb(1 2 3 / 50%)')).toEqual({ r: 1, g: 2, b: 3, a: 0.5 })
    expect(() => parseColor('var(--ink)')).toThrow()
  })

  it('converts RGB channels from percentages of 255', () => {
    expect(parseColor('rgb(100% 100% 100%)')).toEqual({ r: 255, g: 255, b: 255, a: 1 })
    expect(contrastRatio('rgb(100% 100% 100%)', '#fff')).toBeCloseTo(1, 5)
    expect(contrastRatio('rgb(0% 0% 0%)', '#fff')).toBeCloseTo(21, 5)
    expect(parseColor('rgba(50%, 0%, 0%, 25%)')).toEqual({ r: 127.5, g: 0, b: 0, a: 0.25 })
    expect(() => parseColor('rgb(1 2)')).toThrow()
    expect(() => parseColor('rgb(a b c)')).toThrow()
  })

  it('gives 21:1 between black and white, 1:1 for the same color', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#788e83', '#788e83')).toBeCloseTo(1, 5)
  })

  it('composites a translucent layer over an opaque background', () => {
    const mixed = composite(parseColor('#ffffff80'), parseColor('#000000'))
    expect(mixed.a).toBe(1)
    expect(mixed.r).toBeCloseTo(128, 0)
    expect(flatten(['#000', '#ffffff80'])).toEqual(mixed)
  })

  it('matches the reference contrast values', () => {
    expect(contrastRatio('#29342e', '#efeee8')).toBeCloseTo(11.1, 1)
    expect(contrastRatio('#5f6b64', '#efeee8')).toBeCloseTo(4.8, 1)
    expect(contrastRatio('#c4955f', '#efeee8')).toBeCloseTo(2.3, 1)
  })
})
