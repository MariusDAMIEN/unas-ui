# Unas UI — Glass · Motion · Effects backlog (v0.3.0 continuation)

**Date:** 2026-12-18 · **Branch:** `feat/unas-ui-v0.3-overhaul` · **Baseline commit:** `0557b8c`

This backlog continues [`2026-12-16-v0.3-overhaul-audit.md`](2026-12-16-v0.3-overhaul-audit.md). It is driven
by a live re-inspection of Storybook (light/dark, 900–1440 px) and by measurements, not by the brief alone.

## 1. Verified baseline

| Check                          | Result                                                                                        |
| ------------------------------ | --------------------------------------------------------------------------------------------- |
| `type-check`, `lint`, `vitest` | Pass — 19 files, 259 tests                                                                    |
| `format:check`                 | Failed on 31 files (half-finished MDX table edits) → fixed in `0557b8c`                       |
| `dist/index.js`                | 76 761 B raw · 20 919 B gzip                                                                  |
| `dist/style.css`               | 360 098 B raw · 49 034 B gzip (≈ 80 % generated PrimeVue theme)                               |
| Storybook entries              | 341, no console/page errors on inspected stories                                              |
| `storySort`                    | Declared in `main.ts`, ignored by Storybook 11 (audit P1-01, still open) → fixed in `0557b8c` |
| MDX tables                     | 9 pages broken by a malformed `\ \|` escape in uncommitted edits → fixed in `0557b8c`         |

## 2. Findings from the live inspection

| ID   | Finding                                                                                                                                                                                                                          | Severity |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| G-01 | **Glass is not perceptible.** Every surface sits on a flat `--ground`; `glass`, `glass-strong` and `solid` read as three nearly identical off-white cards. There is no specular rim, no light direction, no optical depth scale. | P0       |
| G-02 | Glass documentation advertises values (`blur 30 px · saturation 175 %`) that differ from the live tokens (`24 px · 165 %`).                                                                                                      | P1       |
| G-03 | Only four materials exist (`glass`, `glass-strong`, `solid`, `well`); no smoked/crystal/frosted family, no elevation-to-material mapping for menus vs dialogs vs floating panels.                                                | P1       |
| M-01 | Motion is a set of 6 duration tokens and 5 cubic curves. No springs, no profiles, no reusable primitives (presence, reveal, stagger, number), no JS-level reduced-motion contract.                                               | P0       |
| M-02 | `sg-reduce-motion` zeroes CSS durations only; canvas (`SgAmbientLight` cross-fade) and any future JS animation are not covered by a shared API.                                                                                  | P1       |
| E-01 | No effects layer (spotlight, glow border, tilt, aurora, particles).                                                                                                                                                              | P1       |
| C-01 | Charts: only `SgBarChart` (no animation, no tooltip, single series). No line/area, sparkline, donut, progress ring.                                                                                                              | P1       |
| C-02 | No AI-interface components (chat message, prompt input, tool call, token usage) although the brief targets agent platforms.                                                                                                      | P1       |
| A-01 | No machine-readable component metadata: `catalog.ts` lists PrimeVue controls only; no `llms.txt`, no `AGENTS.md`.                                                                                                                | P1       |
| D-01 | No interactive labs (glass, motion) and no showcase page; the first impression is a list of components.                                                                                                                          | P1       |

## 3. Prioritised backlog

Each item lists its acceptance criteria. ✅ = delivered on this branch, ◐ = partial (state documented), ☐ = not started.

### Phase A — Unas Glass (material system)

- ✅ **A1 Material tokens** — `soft`, `frosted`, `crystal`, `smoked`, `solid` (+ legacy `glass`, `glass-strong`,
  `well` kept). _AC:_ each material defines tint, blur, saturation, rim, sheen, shadow and grain tokens in light,
  dark, reduced-transparency and high-contrast; legacy class names unchanged.
- ✅ **A2 Optical depth scale** — `--depth-0…5` (canvas → floating) mapping to shadow + blur + rim strength. _AC:_
  documented table of which surface uses which depth; menus/dialogs consume it.
- ✅ **A3 Light model** — global light direction (`--glass-light-x/y`) and per-surface pointer light
  (`--glass-px/py`). _AC:_ one passive, rAF-coalesced listener per reactive surface, no listener when not reactive,
  inert under reduced motion and on coarse pointers.
- ✅ **A4 `SgSurface` v2 / `SgCard`** — new `material`, `depth`, `reactive`, `interactive` props, fully backward
  compatible. _AC:_ old props render byte-identical classes; tests for each material.
- ✅ **A5 Honesty** — refraction is a _simulated_ edge-lensing highlight, documented as such; no claim of physical
  simulation.

### Phase B — Unas Motion

- ✅ **B1 Motion profiles** — `static | subtle | expressive | immersive` in the runtime (persisted, SSR-safe), with
  `--motion-scale` and `--motion-distance` tokens. _AC:_ reduced motion forces `static`; tests for resolution order.
- ✅ **B2 Springs** — analytic damped-spring solver → CSS `linear()` easing + duration; token presets with cubic
  fallback behind `@supports`. _AC:_ unit tests on settle time and overshoot; generated tokens match the solver.
- ✅ **B3 Primitives** — `SgPresence`, `SgStagger`, `SgReveal`, `SgAnimatedNumber`, `useFlip`, `useReducedMotion`,
  `useMotionProfile`, `animate()`. _AC:_ all respect reduced motion, cancel on unmount, shared
  `IntersectionObserver`, SSR-safe.
- ✅ **B4 Directives** — `vMagnetic`, `vTilt`, `vGlassLight`. _AC:_ cleanup on unmount, no-op on coarse pointer and
  reduced motion.

### Phase C — Unas Effects (`@unas-ui/core/effects`, opt-in entry)

- ✅ **C1** `SgSpotlight`, `SgGlowBorder`, `SgAurora`, `SgParticleField`, `SgShimmerText`. _AC:_ pause off-screen and in
  hidden tabs, static frame under reduced motion, DPR-capped canvas, individually disableable, theme-aware.

### Phase D — Unas Charts (`@unas-ui/core/charts`)

- ✅ **D1** `SgLineChart` (line/area, multi-series, gaps, keyboard-navigable tooltip, draw-in), `SgSparkline`,
  `SgDonutChart`, `SgProgressRing`; `SgBarChart` gains entrance animation. _AC:_ zero dependencies, visually-hidden
  data table, empty state, formatter prop, reduced-motion aware.

### Phase E — Catalog extension

- ✅ **E1 AI** — `SgChatMessage`, `SgPromptInput`, `SgToolCall`, `SgTokenUsage`. Provider-agnostic.
- ✅ **E2 Layout/navigation** — `SgBentoGrid`, `SgDock`.
- ☐ **E3 Developer** — `SgLogViewer`.

### Phase F — Labs and showcase

- ✅ **F1 Glass Lab** — movable light source, materials over several backdrops, static vs reactive comparison.
- ✅ **F2 Motion Lab** — spring/curve visualiser, play/replay/slow-motion, parameters, copyable code.
- ✅ **F3 Showcase** — Storybook landing experience composed only from public components.

### Phase G — AI-native metadata

- ✅ **G1** `scripts/generate-metadata.mjs` derives `dist/components.json`, `llms.txt`, `llms-full.txt` from the
  sources (`vue-component-meta`); test fails if an exported component lacks metadata. `AGENTS.md` with rules.

### Phase H — Quality and release

- ◐ **H1** Tests for every new unit; Playwright visual checks of labs; bundle budgets enforced by a test.
- ◐ **H2** CHANGELOG, migration notes, README, before/after screenshots, PR (not merged, not published).

## 4. Explicitly out of scope for this pass

Recorded so nothing is silently claimed: Gantt, Kanban, calendar, file manager, code editor, network topology,
globe, WebGL effects, Unas Studio export pipeline beyond CSS/JSON tokens, separate npm packages, an MCP server.
They remain on the roadmap with their own acceptance criteria.

## 5. Outcome (2026-12-19)

| Item              | State                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A–D, E1, E2, F, G | Delivered with unit tests, stories and browser verification.                                                                                                                                                                                                                                                                                                                                                                                              |
| E3 `SgLogViewer`  | ☐ Not started — moved to the roadmap with the other developer tools.                                                                                                                                                                                                                                                                                                                                                                                      |
| H1 Tests          | ◐ 482 unit tests; 135 E2E tests (axe light/dark, overflow, real-browser motion/glass) — last full run 134 passed / 1 failed (transient dock overflow during resize, fixed; the affected tests then passed 12/12 with `--repeat-each=3`, the full suite was not re-run after that fix), consumer smoke, size budgets, SSR without DOM. Stored visual-regression baselines in CI are not set up. FPS / CPU / memory on reference devices were not measured. |
| H2 Release        | ◐ Changelog, migration guide, README, docs and PR prepared; no tag, no npm publication (the package is not on npm; publication requires the `@unas-ui` scope and an `NPM_TOKEN`).                                                                                                                                                                                                                                                                         |

### Defects found and fixed during this pass

1. Scoped preference rules (`:global(.x) .y`) applied to `<html>` in five components (pre-existing).
2. Dark-scope material leak: solid surfaces nested in smoked glass / scoped dark containers rendered light-on-light.
3. Smoked glass secondary text 3.86:1 (< AA).
4. Entrance animations skipped above the fold (reveal applied before the hidden state was painted).
5. `SgBentoItem` min-content overflow at 320 px; dock overflow and name/label mismatch (axe); showcase
   `aria-hidden` region containing focusable elements (axe).
6. `useMotionProfile` ignored root profile classes without the runtime; flat chart series without a tick at
   their value; `SgChatContainer` crash without `Element.scrollTo`.
7. Stale docs (Glass/Motion token tables, component counts, SSR claim without a test — now backed by one).

### Before / after

Baseline captures (`0557b8c`) are in [`screenshots/glass-motion-before/`](screenshots/glass-motion-before) and the
same stories after this pass, plus the new labs and showcases, in
[`screenshots/glass-motion-after/`](screenshots/glass-motion-after) (light and dark).
