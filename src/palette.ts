/*
 * Primitive palette for Unas UI (Soft Glass).
 * Single source of truth for the PrimeVue preset; the same values are mirrored as CSS custom properties in
 * `src/styles/tokens.css`. `src/__tests__/tokens.spec.ts` verifies that both stay in sync.
 *
 * Primitives are raw values: components and application code should consume semantic tokens instead.
 */

export const graphite = {
  50: '#f3f5f3',
  100: '#e3e8e5',
  200: '#c6cfca',
  300: '#a2afa8',
  400: '#7e8d85',
  500: '#5f6e66',
  600: '#4a5751',
  700: '#38443e',
  800: '#29342e',
  900: '#1d2621',
  950: '#121815',
} as const

export const stone = {
  0: '#ffffff',
  50: '#faf9f6',
  100: '#f3f2ee',
  200: '#e7e8e2',
  300: '#d6d8d1',
  400: '#b4b8b0',
  500: '#8e948c',
  600: '#6c736b',
  700: '#4f5650',
  800: '#343a35',
  900: '#232825',
  950: '#161a18',
} as const

export const sage = {
  50: '#f1f4f2',
  100: '#e0e7e3',
  200: '#c3d0c9',
  300: '#a3b5ab',
  400: '#8ca196',
  500: '#788e83',
  600: '#627669',
  700: '#4f6155',
  800: '#3e4c43',
  900: '#2f3a33',
  950: '#1d2420',
} as const

export const sand = {
  50: '#fbf6f1',
  100: '#f4e9dd',
  200: '#ecdac8',
  300: '#e5d0ba',
  400: '#d7b99b',
  500: '#c49c76',
  600: '#a97c52',
  700: '#8a5a2b',
  800: '#6d4521',
  900: '#523319',
  950: '#33200f',
} as const

export const PALETTES = { graphite, stone, sage, sand } as const
