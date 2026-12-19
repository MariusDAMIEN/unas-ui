# Changelog

All notable changes to Unas UI are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [0.3.0] - Unreleased

A major evolution: Unas UI becomes a glass-native, motion-first design system. Pre-1.0, so this is a **minor**
release; the behavioural changes below are listed under _Changed_ and in the migration guide.

### Added

- **Unas Glass** (`glass.css`, included in `style.css`, also `@unas-ui/core/glass.css`): material system with
  `soft` (historic), `frosted`, `crystal`, `smoked` (dark island) and `solid`; optical depth scale
  `--depth-0…5` / `.sg-depth-*`; luminous rim and specular sheen lit by `--glass-light-angle` (a documented
  lighting approximation, not an optical simulation); `reactive` pointer light, `liquid` light drift,
  `interactive` lift and `grain` texture. `GLASS_MATERIALS` / `GLASS_DEPTHS` catalogue.
- `SgSurface` props `depth`, `reactive`, `liquid`, `interactive`, `grain` and materials `soft | frosted |
crystal | smoked | solid`. New `SgCard` (stretched-link navigation cards, actions, media, tilt).
- **Unas Motion**: runtime motion profiles `static | subtle | expressive | immersive`
  (`choices.motionProfile`, `motionProfile`, persisted, SSR-safe, reduced motion always resolves to `static`);
  `--motion-scale`, `--motion-distance`, `--m-reveal`, `--m-stagger`; analytic spring solver
  (`springEasing`, `springPosition`, `SPRINGS`) with `--spring-{snappy,gentle,bouncy,liquid}` CSS `linear()`
  tokens and cubic fallbacks; `animate()`, `interrupt()`, `useFlip()`, `useReducedMotion()`,
  `useMotionProfile()`, `useInView()`, `usePageVisible()`, `observeIntersection()`; directives
  `v-glass-light`, `v-magnetic`, `v-tilt`; components `SgPresence`, `SgStagger`, `SgReveal`,
  `SgAnimatedNumber`, `SgAnimatedText` with presets `fade, rise, sink, scale, blur, glass, slide`.
- **Unas Effects** (`@unas-ui/core/effects`, opt-in): `SgAurora`, `SgParticleField`, `SgSpotlight`,
  `SgGlowBorder`, `SgShimmerText` — paused off-screen and in hidden tabs, static under reduced motion.
- **Unas Charts** (`@unas-ui/core/charts`, no dependency): `SgLineChart` (line/area, gaps, monotone
  smoothing, tooltip, keyboard exploration, data table), `SgSparkline`, `SgDonutChart`, `SgProgressRing`,
  plus `SgBarChart`; geometry helpers (`niceTicks`, `monotonePath`…).
- **Unas AI** (`@unas-ui/core/ai`, provider-agnostic): `SgChatContainer`, `SgChatMessage`,
  `SgPromptInput`, `SgToolCall`, `SgTokenUsage`.
- Layout and navigation: `SgBentoGrid`, `SgBentoItem`, `SgDock`; data/flow components `SgFlow`, `SgDiagram`.
- `SgStat` `trend` prop (direction independent of `deltaTone`).
- **AI-native metadata**: `metadata/components.json` (exported as `@unas-ui/core/components.json`),
  `llms.txt`, `llms-full.txt` generated from the sources; `AGENTS.md`; `npm run metadata` /
  `metadata:check` (CI, release, `prepublishOnly`).
- Foundations (earlier on this branch): 3-tier token architecture (primitives, semantic `--bg-* / --fg-* /
--primary* / --border-* / --status-*`, component tokens), `contrast` preference and `sg-high-contrast`,
  scoped `.unas-dark` / `[data-theme]` containers, density modes, `createBrandTheme()`, SSR-safe runtime,
  composables (`useFocusTrap`, `useRovingTabindex`, `useDirection`, `useOverlayPosition`, `usePlatform`)
  and a 51-control PrimeVue preset consuming semantic tokens.
- Storybook: Glass Lab, Motion Lab, showcase home, AI Command Center, effects and charts galleries; new
  E2E (axe light/dark, overflow, real-browser motion and glass checks) and consumer smoke coverage.

### Changed

- `SgSurface` with `material="glass" | "glass-strong" | "solid"` now renders the Unas Glass material layers
  (`soft`, `frosted`, `solid`): visible rim light, sheen and depth shadow. Legacy classes stay on the element.
- Duration tokens are expressions of the profile (`--m-base: calc(0.2s * var(--motion-scale))`); read them in
  CSS, not by parsing `getComputedStyle` strings.
- `SoftGlassView` gains `motionProfile`; `SoftGlassChoices` gains `motionProfile` (default `subtle`).
- Glass & Materials and Motion documentation is generated from the live catalogue and solver.

### Fixed

- Scoped preference rules written as `:global(.x) .y` leaked onto `<html>` (reduced transparency repainted
  the whole page, reduced motion removed root transitions) in `SgCodeBlock`, `SgContextMenu`, `SgDiagram`,
  `SgSplitView`, `SgToolbar`; guarded by a test.
- Material tokens resolved light values inside dark scopes: a solid surface inside smoked glass or a scoped
  `.unas-dark` container rendered light-on-light.
- Entrance animations never played above the fold (state revealed before the hidden state was painted).
- Smoked glass secondary text contrast (3.86:1 → ≥ 4.5:1).
- `SgStat` showed ▼ for increases with a negative tone; Storybook `storySort` was ignored; broken MDX tables.

## [0.2.2] - 2026-12-16

### Changed

- Replace Instrument Serif with self-hosted Belleza for display and page titles, including
  `SgPageHeader`, authentication patterns and Storybook branding. Use Belleza's native 400 weight
  and a dedicated `--tracking-display` token (`0.005em`). Interface text remains in Geist.
- Introduce the semantic `--f-display` font token and `sg-display-font` utility; preserve
  `--f-serif` and `sg-serif` for compatibility. Update typography documentation and font notices.

## [0.2.1] - 2026-12-15

### Added

- `SgCodeBlock` accessible code block: `code` (required), `language`, `filename`, `lineNumbers`
  (default `true`), `copyable` (default `true`), `wrap` (default `false`), `maxHeight` and
  `ariaLabel` props; `copy(code)` event and `#header` / `#actions` slots; semantic `<pre><code>`
  with decorative `aria-hidden` line numbers, accessible copy button with localized labels
  (`codeBlock`, `copy`, `copied`, `copyError`), `role="status"` polite live region with ~2 s reset
  and timer cleanup on unmount, Clipboard API with `execCommand` fallback and visible error state,
  keyboard-focusable scroll region (`role="region"`, `tabindex="0"` when horizontal scrolling is
  possible), CSS wrap and `maxHeight` vertical scrolling, LTR code content inside RTL layouts,
  tokens only (reduced motion, reduced transparency, forced colours) and no new dependency.
  Storybook stories, MDX documentation, tests and README/Roadmap entries added.
- `SgContextMenu` accessible context menu (WAI-ARIA Menu Button / Context Menu pattern):
  `items` (`ContextMenuItem[]` with `id`, `label`, `shortcut`, `disabled`, `danger`,
  `separatorBefore`), `disabled`, `ariaLabel` and optional `open` (`v-model:open`) props;
  `update:open` and `select(id, item)` events; default trigger slot receiving the contextmenu and
  keyboard listeners, optional scoped `item` slot and exposed `openAt(x, y)` / `close()` methods;
  opening on right click, `Shift+F10` and the `ContextMenu` key with focus on the first enabled
  item; `role="menu"` / `role="menuitem"` / `role="separator"`, `aria-disabled`, roving tabindex
  and localized `contextMenu` label; arrow keys with wrap-around, Home/End, case- and
  diacritic-insensitive type-ahead, Enter/Space activation, Escape focus restoration and Tab
  release; closing on outside pointer down, scroll, resize and selection; teleported fixed
  positioning with viewport flipping, clamping and RTL mirroring; `--sg-z-context-menu` token,
  density, reduced motion, reduced transparency and forced colours support. Storybook stories,
  documentation and tests added.
- `SgToolbar` accessible action bar (WAI-ARIA Toolbar pattern): `orientation` (`horizontal` /
  `vertical`), `ariaLabel` and `loop` props; `role="toolbar"` with `aria-orientation` and
  `aria-label`, `role="group"` containers and native focusable item controls; roving tabindex with a
  single tab stop, dynamic updates on focus, disabled, `aria-disabled`, `hidden` and item changes;
  arrow keys (reversed in RTL), Home/End, wrap-around, skipping unavailable items and no interception
  inside inputs, textareas or contenteditable elements; localized `toolbar` label; tokens, density,
  reduced motion, reduced transparency, forced colours and logical properties. Storybook stories,
  documentation and tests added.
- Right-to-left (RTL) support: `SgAppFrame`, `SgNavRail`, `SgStepper`, `SgSpaceButton` and `SgFact`
  use CSS logical properties so text alignment, spacing, margins and borders follow `dir="rtl"` on
  the document or any ancestor. The `SgAppFrame` mobile drawer anchors to the inline-start edge and
  slides out from the right in RTL; collapsed `SgNavRail` count and lock badges move to the icon's
  inline-end corner. Storybook adds a **Direction** (`LTR` / `RTL`) toolbar applied synchronously to
  `<html dir>`, an RTL example page (`Patterns/RTL`) with Arabic labels and dark/light support, RTL
  documentation (`stories/patterns/Rtl.mdx`, README) and static/behavioural guards in
  `src/__tests__/rtl.spec.ts`.
- `SgSplitView` accessible split view / resizable panels: `modelValue` (`v-model`, optional,
  default `50`), `min` (default `15`), `max` (default `85`, raised to `min` when `min > max`),
  `orientation` (`horizontal` / `vertical`), `step` (default `5`), `defaultValue` (default `50`),
  `disabled` and `ariaLabel` props; `update:modelValue` and `resize` events; `start`, `end` and
  `handle` slots; `role="separator"` handle with `aria-valuemin/max/now/valuetext`,
  `aria-orientation` mapped to the separator axis, `aria-controls` pointing to the start panel;
  keyboard arrows (Shift doubles the step), Home, End and Enter reset; pointer/touch dragging with
  pointer capture when available; double-click reset; RTL-aware layout and horizontal arrows;
  localized `splitViewHandle` label; tokens, reduced motion, reduced transparency and forced
  colours support. Storybook stories, interactive demo, documentation and tests added.
- `SgStepper` accessible multi-step progress indicator: `items`, `modelValue` (`v-model`),
  `orientation` (`horizontal` / `vertical`), `clickable` and `ariaLabel` props; derived completed,
  current, upcoming, error and disabled states; `<nav>` + ordered list semantics with
  `aria-current="step"`; opt-in clickable mode with roving tabindex, wrapping arrow-key navigation
  skipping disabled steps, Home/End and Enter/Space activation; localized labels (`stepper`,
  `stepCompleted`, `stepOptional`, `stepError`); responsive wrapping and vertical stacking below
  640 px; tokens, reduced motion and forced-colours support. Storybook stories, documentation and
  tests added.
- `SgCommandPalette` accessible command launcher (`combobox` + `listbox` ARIA pattern): `open`
  (`v-model:open`), `groups`, `placeholder`, `emptyText` and `ariaLabel` props; `update:open` and
  `select` events; localized empty slot and labels (`commandPalette`, `commandPalettePlaceholder`,
  `commandPaletteEmpty`); case- and diacritic-insensitive AND filtering; keyboard navigation with
  wrapping and disabled-item skipping; teleported modal dialog with focus trap, background inert,
  scroll lock and focus restoration. Storybook stories, documentation and tests added.
- `SgNavRail` collapsed icon-only mode: `collapsed` boolean prop (default `false`), compact
  `--sg-rail-collapsed-w` layout token, native `title` tooltips, visually hidden accessible labels,
  group separators, icon-corner count badges and padlocks, and automatic `SgAppFrame` navigation
  column sizing via `:has(.sg-rail.is-collapsed)`. The mobile drawer always renders the rail
  expanded. Storybook story `Collapsed` and documentation added.

## [0.2.0] - 2026-12-14

### Added

- Components: `SgAlert`, `SgDescriptionList`, `SgEmptyState`, `SgPageHeader`, `SgSectionHeader`,
  `SgStat`, `SgTimeline`.
- Runtime density preference: `choices.density` (`compact`, `standard`, `comfortable`) with
  `sg-density-compact` / `sg-density-comfortable` classes and `DENSITY_STORAGE_KEY`.
- Token foundations: primitive palette scales, semantic status tokens (`--success`, `--info`,
  washes, `--on-attn-mark`), chart tokens (`--chart-1`…`--chart-6`), field tokens (`--sg-field`,
  `--sg-field-border`), focus tokens, radius tokens (`--r-xs`, `--r-control`, `--r-pill`),
  typography weights/tracking, elevation aliases, `--m-ambient` and density tokens.
- 24 PrimeVue controls added to the catalog and theme (accordion, autocomplete, avatar, breadcrumb,
  buttongroup, datatable, datepicker, fileupload, inputnumber, inputotp, message, multiselect,
  paginator, password, progressbar, radiobutton, skeleton, slider, splitbutton, tabs, tag,
  textarea, timeline, togglebutton), with stories and documentation.
- Reference patterns: Data Management, Settings, Authentication, Monitoring, Complex States and a
  rebuilt Dashboard (stats, chart, filters, notifications, activity table).
- Documentation: Design Principles, Migration Guide, Changelog and Roadmap pages; refreshed
  foundation docs and component docs.
- Tests: component tests for new primitives, token/palette/contrast guardrails, density tests,
  Playwright end-to-end tests for responsive overflow, themes, density, keyboard focus and axe-core
  accessibility checks.

### Changed

- Solid surface (`.sg-solid`) is near-opaque and no longer applies backdrop blur.
- Focus ring no longer forces `border-radius` on focused elements, so pills and circles keep shape.
- PrimeVue form fields use the 3:1 `--sg-field-border` token; controls, overlays and focus rings
  reference design tokens for radius and colour.
- Storybook theme and density toolbars replace the intermittent decorator; sidebar order now uses
  `options.storySort`.

### Fixed

- `SgKbd` contrast (4.35:1 at 11 px) raised to AA with 12 px `--ink-2` text.
- `SgIconChip` attention tone dark-mode contrast uses `--on-attn-mark`.
- Forms pattern no longer overflows at 320 px.
- Storybook preview no longer depends on the operating-system colour scheme for explicit themes.

[0.3.0]: https://github.com/MariusDAMIEN/unas-ui/compare/v0.2.2...HEAD
[0.2.2]: https://github.com/MariusDAMIEN/unas-ui/releases/tag/v0.2.2
[0.2.1]: https://github.com/MariusDAMIEN/unas-ui/releases/tag/v0.2.1
[0.2.0]: https://github.com/MariusDAMIEN/unas-ui/releases/tag/v0.2.0

## [0.1.0] - 2026-12-14

### Added

- Initial public release of `@unas-ui/core`, a Vue 3 and TypeScript design system built on PrimeVue 4.5.5.
- Soft Glass design tokens (colors, materials, elevation, radii, typography, spacing, motion), light and
  dark themes, and reduced-transparency / reduced-motion preferences.
- Host runtime `createSoftGlass()` with persisted theme and preference choices, custom storage prefix,
  localized labels, and a single PrimeVue/Toast/Tooltip installation.
- Build-time generated PrimeVue theme and structural CSS, served as a stylesheet so production
  Content-Security-Policy rules that reject injected `<style>` tags are respected.
- Components: `SgAmbientLight`, `SgAppFrame`, `SgBrand`, `SgFact`, `SgField`, `SgIconChip`, `SgKbd`,
  `SgMark`, `SgNavRail`, `SgSpaceButton` and `SgSurface`.
- Self-hosted Geist, Geist Mono and Instrument Serif fonts (SIL OFL 1.1).
- Exported catalog (`@unas-ui/core/catalog`), contrast utilities (`@unas-ui/core/contrast`), standalone
  token and base sheets (`@unas-ui/core/tokens.css`, `@unas-ui/core/base.css`), and bundled stylesheet
  (`@unas-ui/core/style.css`).
- Unit tests, consumer smoke test, minimal Vite + Vue example, CI workflow and release workflow.

[0.1.0]: https://github.com/MariusDAMIEN/unas-ui/releases/tag/v0.1.0
