/*
 * WAI-ARIA roving tabindex helper for toolbars, tabs, toggle groups, steppers, and menus.
 */
import type { TextDirection } from './useDirection'

export type RovingOrientation = 'horizontal' | 'vertical' | 'both'

export function nextRovingIndex(
  count: number,
  current: number,
  key: string,
  options: {
    orientation?: RovingOrientation
    dir?: TextDirection
    loop?: boolean
    isDisabled?: (index: number) => boolean
  } = {},
): number | null {
  if (count <= 0) return null
  const { orientation = 'horizontal', dir = 'ltr', loop = true, isDisabled } = options
  const enabled = (idx: number) => !isDisabled?.(idx)

  const findFirst = () => {
    for (let i = 0; i < count; i++) if (enabled(i)) return i
    return null
  }
  const findLast = () => {
    for (let i = count - 1; i >= 0; i--) if (enabled(i)) return i
    return null
  }

  if (key === 'Home') return findFirst()
  if (key === 'End') return findLast()

  let delta = 0
  const forwardH = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
  const backwardH = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'

  if (orientation === 'horizontal' || orientation === 'both') {
    if (key === forwardH) delta = 1
    else if (key === backwardH) delta = -1
  }
  if (delta === 0 && (orientation === 'vertical' || orientation === 'both')) {
    if (key === 'ArrowDown') delta = 1
    else if (key === 'ArrowUp') delta = -1
  }
  if (delta === 0) return null

  const start = current >= 0 && current < count ? current : delta > 0 ? -1 : count
  for (let step = 1; step <= count; step++) {
    const raw = start + delta * step
    if (!loop && (raw < 0 || raw >= count)) return null
    const candidate = ((raw % count) + count) % count
    if (enabled(candidate)) return candidate
  }
  return null
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}
