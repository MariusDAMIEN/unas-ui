# Changelog

All notable changes to Unas UI are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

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
- `SgFab` floating action button: PrimeVue `Button` dressed with Soft Glass tokens, `position`
  (bottom-right by default), accessible `label` plus `#icon` slot, `disabled`/`loading` states and
  `@click` emission. Space/Enter activation, visible `focus-visible`, light/dark themes through tokens
  (`--ink`, `--on-ink`, `--elevation-floating`), density via the runtime choices and forced-colours
  support. Storybook story, MDX documentation and tests added.

### Changed

- `SgCodeBlock`: a line separator is inserted between every rendered line in the block's semantic
  content (`textContent`), empty lines included, so assistive technologies announce the code line by
  line. Line numbers stay decorative (`aria-hidden="true"`) and the copied text remains exactly the
  raw `code`, byte for byte.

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
