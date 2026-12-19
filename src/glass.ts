/*
 * Unas Glass — material catalogue (single source of truth for documentation, the Glass Lab and the AI catalogue).
 * Token values live in src/styles/glass.css; `glass.spec.ts` checks both stay in sync.
 */
import type { GlassDepth, GlassMaterial } from './types'

export interface GlassMaterialInfo {
  name: GlassMaterial
  label: string
  /** What the material is for. */
  use: string
  /** Default optical depth when used through SgSurface / SgCard. */
  depth: GlassDepth
  /** Relative GPU cost: blur radius is the main driver. */
  cost: 'none' | 'low' | 'medium' | 'high'
  /** Backdrop requirement for legibility. */
  legibility: string
}

export const GLASS_MATERIALS: readonly GlassMaterialInfo[] = [
  {
    name: 'soft',
    label: 'Soft glass',
    use: 'The historic Unas material: navigation, tiles, queues, cards over ambient light.',
    depth: 2,
    cost: 'medium',
    legibility:
      'Body text ≥ 4.5:1 over the Unas ambient grounds; use frosted or solid over busy imagery.',
  },
  {
    name: 'frosted',
    label: 'Frosted glass',
    use: 'Heavier diffusion and opacity: menus, drawers, popovers, dense overlays.',
    depth: 4,
    cost: 'high',
    legibility: 'Safe over any background, including photography.',
  },
  {
    name: 'crystal',
    label: 'Crystal glass',
    use: 'Clear and luminous: hero tiles and floating accents over rich, calm backgrounds.',
    depth: 3,
    cost: 'low',
    legibility:
      'Decorative or large text only over busy backgrounds; pair with a solid inner area for body copy.',
  },
  {
    name: 'smoked',
    label: 'Smoked glass',
    use: 'Deep tinted glass, a dark island in light interfaces: media bars, HUDs, command surfaces.',
    depth: 3,
    cost: 'medium',
    legibility:
      'Adopts dark-theme text roles automatically; ≥ 4.5:1 over light and mid backgrounds.',
  },
  {
    name: 'solid',
    label: 'Solid glass',
    use: 'Opaque, keeps the rim and depth language: tables, long reading, low-power devices.',
    depth: 1,
    cost: 'none',
    legibility: 'Always legible; the reduced-transparency target for every other material.',
  },
] as const

export const GLASS_DEPTHS: readonly { depth: GlassDepth; role: string }[] = [
  { depth: 0, role: 'Canvas — page background, no shadow' },
  { depth: 1, role: 'Container — sections, solid reading surfaces' },
  { depth: 2, role: 'Card — tiles, cards, grouped content' },
  { depth: 3, role: 'Panel — navigation, side panels, toolbars' },
  { depth: 4, role: 'Menu — dropdowns, popovers, context menus' },
  { depth: 5, role: 'Floating — dialogs, command palette, floating panels' },
] as const
