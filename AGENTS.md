# AGENTS.md — building with Unas UI

Instructions for coding agents (Claude Code, Codex, Antigravity…) **using** Unas UI in an application, and for
agents **contributing** to this repository. Keep context small: read `llms.txt` first (one line per component),
then only the entries you need in `llms-full.txt` or `metadata/components.json`.

## 1. Setup (once per application)

```ts
import { createApp } from 'vue'
import { createSoftGlass } from '@unas-ui/core/host'
import '@unas-ui/core/style.css'

createApp(App).use(createSoftGlass()).mount('#app')
```

Entries: `@unas-ui/core` (components, glass, motion), `@unas-ui/core/charts`, `@unas-ui/core/ai`,
`@unas-ui/core/effects` (opt-in, decorative). PrimeVue controls listed in `@unas-ui/core/catalog` are already
dressed — import them from `primevue/<name>` and do not restyle them.

## 2. Composition rules

1. **Use a component before writing markup.** Cards → `SgCard`; panels → `SgSurface`; page titles →
   `SgPageHeader`; KPIs → `SgStat` / `SgAnimatedNumber`; lists of facts → `SgDescriptionList`; empty states →
   `SgEmptyState`; layout mosaics → `SgBentoGrid`; app shell → `SgAppFrame` + `SgNavRail`; charts →
   `@unas-ui/core/charts`; conversations → `@unas-ui/core/ai`.
2. **Never hand-write glass.** No custom `backdrop-filter`, translucent `rgba` backgrounds or shadows. Use
   `<SgSurface material depth>` or the classes `sg-mat sg-mat--<material> sg-depth-<n>`.
3. **Choose the material by role:**
   - `soft` — default for cards, tiles and navigation over ambient light;
   - `frosted` — menus, popovers, drawers, anything over busy content;
   - `crystal` — decorative hero accents over calm backgrounds (not long text);
   - `smoked` — a dark island inside a light UI (media bars, HUDs, command surfaces);
   - `solid` — tables, forms, long reading, dense data.
4. **Depth expresses hierarchy, not decoration:** 0 canvas · 1 container · 2 card · 3 panel/navigation ·
   4 menu/popover · 5 dialog/floating. Do not nest cards in cards; nest at most one material inside another.
5. **Only tokens.** Colours `var(--ink | --ink-2 | --ink-3 | --now | --success | --attn | --fault | --info)`,
   spacing `var(--s1…s10)`, radii `var(--r-*)`, type `var(--t-*)`, charts `var(--chart-1…6)`. No hex values in
   application CSS. Status colours always come with text or an icon.
6. **Glass needs light behind it.** Put `SgAmbientLight` (app background) or `SgAurora` (section) behind glass,
   or use `solid` on flat backgrounds.

## 3. Motion rules

- Use `SgPresence` (enter/leave), `SgStagger` (lists), `SgReveal` (on scroll), `SgAnimatedNumber`,
  `SgAnimatedText`, `useFlip`, `animate()` and the directives `v-magnetic`, `v-tilt`, `v-glass-light`.
- Never use raw `setInterval`/`requestAnimationFrame` loops or hard-coded durations: use `var(--m-*)` and
  `var(--spring-<name>)` / `var(--spring-<name>-duration)` so the motion profile and reduced motion apply.
- Profile: `subtle` for business applications (default), `expressive`/`immersive` for showcases only.
- Content must never depend on an animation: everything is visible without JavaScript and when static.

## 4. Accessibility rules (WCAG 2.2 AA)

- Every interactive element is a real `button`, `a` or form control with an accessible name.
- Charts need a `label`; they render their own data table — do not hide it.
- Do not remove focus outlines; do not put interactive content inside a clickable `SgCard` (use `#actions`).
- Effects are decorative: never convey information through them.
- Test both themes; respect `reduce`/`full` preferences exposed by `useSoftGlass()`.

## 5. Performance rules

- Import effects only where they are shown; one `SgParticleField`/`SgAurora` per view is plenty.
- Prefer `solid` for long tables and low-power targets; blur is the main GPU cost.
- Charts and effects pause off-screen by themselves — do not add your own observers.

## 6. Recipes

- **Dashboard:** `SgAppFrame` → `SgPageHeader` → `SgBentoGrid` of `SgCard` (KPIs with `SgStat` +
  `SgSparkline`, one `SgLineChart`) → PrimeVue `DataTable` in a `solid` card.
- **AI workspace:** `SgChatContainer` with `SgChatMessage`/`SgToolCall` children and `SgPromptInput` in the
  `#composer` slot; `SgTokenUsage` in a side `SgCard`.
- **Settings:** `SgPageHeader` + `solid` `SgCard`s with `SgField` + PrimeVue inputs; `SgAlert` for outcomes.
- **Landing:** `SgAurora` behind a hero with `SgAnimatedText`; `SgReveal` sections; `SgBentoGrid` features.

## 7. Contributing to this repository

- Validate with `npm run format:check && npm run lint && npm run type-check && npm test && npm run build &&
npm run metadata:check`; visual checks with `npm run test:e2e` and Storybook (`npm run storybook`).
- After changing a component API, run `npm run metadata` and commit `metadata/`, `llms.txt`, `llms-full.txt`.
- Scoped CSS: never write `:global(.x) .y` (Vue drops `.y`); write `.x .y`. Use logical properties (RTL guard).
- Never weaken lint, type or test settings to make a change pass.
