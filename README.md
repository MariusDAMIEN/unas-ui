# Unas UI

**Open source. Timeless design.**

**Documentation:** [unas-ui.damien.pw](https://unas-ui.damien.pw) — interactive Storybook covering foundations, components, PrimeVue controls and patterns.

Unas UI is a small, durable design system for Vue 3 applications, built on PrimeVue 4.5.5 and TypeScript.
It provides the **Soft Glass** visual language: warm ivory and stone surfaces, graphite ink, sage accents and
sand attention marks, with translucent materials, restrained motion and careful accessibility defaults.

The package `@unas-ui/core` is framework-native to Vue 3 (it is not a multi-framework abstraction): tokens,
a host runtime for theme and accessibility preferences, self-hosted fonts, a dress-up preset for PrimeVue
controls, and a set of accessible Vue components.

> **Status: 0.2.0 (next minor release, prepared on this branch).** The API is usable and tested but
> may evolve before 1.0.0. Minor releases before 1.0.0 may contain breaking changes documented in the
> [changelog](CHANGELOG.md). The latest published GitHub release remains 0.1.0 until 0.2.0 is tagged.

## Contents

- [Installation](#installation)
- [Quick start](#quick-start)
- [Components](#components)
- [Runtime, themes and preferences](#runtime-themes-and-preferences)
- [Design tokens and customization](#design-tokens-and-customization)
- [PrimeVue controls and Content-Security-Policy](#primevue-controls-and-content-security-policy)
- [Public exports](#public-exports)
- [Right-to-left (RTL)](#right-to-left-rtl)
- [Compatibility](#compatibility)
- [Examples](#examples)
- [Storybook](#storybook)
- [Development](#development)
- [Contributing and license](#contributing-and-license)

## Installation

Peer dependencies: `vue` (`^3.5.0`) and `primevue` (`4.5.5`, pinned because the build-time CSS generation
uses PrimeVue internals and the generated theme is validated against that exact release).

```bash
npm install vue@^3.5.0 primevue@4.5.5 @unas-ui/core
```

### Installing the current 0.1.0 release

The npm registry publication is prepared in the release workflow but the `@unas-ui` npm scope still needs
to be claimed and an `NPM_TOKEN` secret configured (see [RELEASING.md](RELEASING.md) for the exact status).
Until the package is published on npm, install the exact version-identifiable tarball attached to the GitHub
release:

```bash
npm install github:MariusDAMIEN/unas-ui#v0.1.0
# or directly the release tarball:
npm install https://github.com/MariusDAMIEN/unas-ui/releases/download/v0.1.0/unas-ui-core-0.1.0.tgz
```

Once published, `npm install @unas-ui/core` and `"@unas-ui/core": "^0.1.0"` are the standard distribution.

## Quick start

Import the bundled stylesheet once (fonts, design tokens, base styles and the generated PrimeVue theme), then
install the host runtime once and mount the application:

```ts
// main.ts
import { createApp } from 'vue'
import '@unas-ui/core/style.css'
import { createSoftGlass } from '@unas-ui/core/host'
import App from './App.vue'

const app = createApp(App)
app.use(createSoftGlass())
app.mount('#app')
```

Use components from the public entry:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  SgAppFrame,
  SgBrand,
  SgFact,
  SgField,
  SgNavRail,
  SgSurface,
  type NavGroup,
} from '@unas-ui/core'

const navOpen = ref(false)
const active = ref('overview')
const name = ref('')
const groups: NavGroup[] = [
  { id: 'main', items: [{ id: 'overview', label: 'Overview', href: '#overview' }] },
]
</script>

<template>
  <SgAppFrame v-model:nav-open="navOpen">
    <template #nav="{ close }">
      <SgNavRail
        v-model="active"
        :groups="groups"
        brand-label="MY APP"
        @select="close"
        @close="close"
      />
    </template>
    <template #bar><SgBrand label="MY APP" /></template>

    <SgSurface material="solid" class="panel">
      <SgField v-slot="{ id }" label="Workspace name">
        <input :id="id" v-model="name" />
      </SgField>
      <SgFact value="21.4" unit="°C" status="verified" source="Probe" />
    </SgSurface>
  </SgAppFrame>
</template>
```

The complete, tested version of this example lives in [`examples/vite-vue`](examples/vite-vue).

## Components

Components are prefixed `Sg` (Soft Glass) and contain presentation and accessibility behavior only — no
application routing, API calls, authentication or business rules.

| Component           | Role                                                                                                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SgAlert`           | Inline feedback with info/success/warning/danger tones, icon, actions and dismissible option; live roles for dynamic messages.                                             |
| `SgAmbientLight`    | Decorative painted background with `dore`, `montagne`, `neutre` ambiences and an evening variant in dark mode.                                                             |
| `SgAppFrame`        | Application shell: floating side navigation, sticky bar, main content; below 1000 px the navigation becomes an accessible modal drawer.                                    |
| `SgBrand`           | Generic brand mark with a `label` prop.                                                                                                                                    |
| `SgCodeBlock`       | Accessible code block with filename/language header, decorative aria-hidden line numbers, copy button with polite live region, keyboard scroll region and LTR code in RTL. |
| `SgCommandPalette`  | Accessible command palette (combobox + listbox) with filtering, keyboard navigation, focus trap and localized labels.                                                      |
| `SgContextMenu`     | Accessible context menu (right click, Shift+F10, arrow keys, type-ahead, viewport collision, RTL) with localized label and roving tabindex.                                |
| `SgDescriptionList` | Semantic `<dl>` of term/value pairs in 1–3 responsive columns, with mono values and a value slot.                                                                          |
| `SgEmptyState`      | Centered empty state with icon, title, description and actions.                                                                                                            |
| `SgFact`            | A value with provenance status (`verified`, `toverify`, `hypothesis`); accessible tooltip, never shows "verified" without a source.                                        |
| `SgField`           | Binds label, hint, error (`role="alert"`), and required state to native or composite controls.                                                                             |
| `SgIconChip`        | Neutral icon container with sizes 28/30/32/42 and `neutral`, `strong`, `ink`, `attn` tones.                                                                                |
| `SgKbd`             | Keyboard shortcut display, using `mod` for ⌘ on Apple platforms and Ctrl elsewhere.                                                                                        |
| `SgMark`            | Status mark (`done`, `attn`, `hyp`, `fault`, `off`), always paired with text.                                                                                              |
| `SgNavRail`         | Glass side navigation with sliding active pill, counters, locked entries, optional brand slot, drawer close button and RTL-aware layout.                                   |
| `SgPageHeader`      | Editorial page header with eyebrow, serif title, lead description, actions and metadata slots.                                                                             |
| `SgSectionHeader`   | Card/section heading with optional eyebrow, description, metadata and actions.                                                                                             |
| `SgSpaceButton`     | Selector button with initials avatar, two-line name, detail text and chevron; optionally overlays a native `<select>`.                                                     |
| `SgSplitView`       | Accessible resizable split panels with keyboard/pointer separator handle, min/max bounds, reset, RTL support and localized labels.                                         |
| `SgStat`            | Labelled metric with unit, delta glyph and spoken comparison label, hint and icon slot.                                                                                    |
| `SgStepper`         | Accessible multi-step progress indicator with completed/current/upcoming/error/disabled states, horizontal or vertical layout and optional keyboard-activatable steps.     |
| `SgSurface`         | Surface container with `glass`, `glass-strong`, `solid` or `well` material and `s`/`m`/`l`/`xl` radius.                                                                    |
| `SgTimeline`        | Ordered event list with dated entries, textual status, tones and optional icons.                                                                                           |
| `SgToolbar`         | Accessible WAI-ARIA action bar with roving tabindex, arrow-key/Home/End navigation, groups, RTL, optional loop and localized label.                                        |

Dressed PrimeVue controls in the public catalog: accordion, autocomplete, avatar, breadcrumb, button,
buttongroup, checkbox, datatable, datepicker, dialog, drawer, fileupload, iconfield, inputicon, inputnumber,
inputotp, inputtext, menu, message, multiselect, paginator, password, popover, progressbar, radiobutton,
select, selectbutton, skeleton, slider, splitbutton, tabs, tag, textarea, timeline, toast, togglebutton,
toggleswitch, tooltip and the `v-tooltip` directive (see
[PrimeVue controls](#primevue-controls-and-content-security-policy)).

## Runtime, themes and preferences

The host installs exactly one runtime instance with `createSoftGlass(options)` from `@unas-ui/core/host`. It
sets classes on `<html>` (`unas-dark`, `sg-reduce-transparency`, `sg-reduce-motion`, and optionally
`sg-density-compact` / `sg-density-comfortable`), installs PrimeVue with `theme: 'none'`, Toast and Tooltip,
and disposes itself when the Vue application unmounts.

```ts
import { createSoftGlass } from '@unas-ui/core/host'

app.use(
  createSoftGlass({
    storagePrefix: 'my-app', // default: 'unas' → .theme, .motion, .transparency, .density
    initial: { theme: 'system', density: 'standard' },
    labels: { skipToContent: 'Aller au contenu' },
  }),
)
```

Components and modules read the consumer view with `useSoftGlass()`:

```ts
import { useSoftGlass } from '@unas-ui/core'

const { choices, dark, reduceMotion, reduceTransparency, labels } = useSoftGlass()
choices.theme = 'dark' // 'light' | 'dark' | 'system'
choices.motion = 'reduce' // 'system' | 'reduce' | 'full'
choices.transparency = 'full' // 'system' | 'reduce' | 'full'
choices.density = 'compact' // 'compact' | 'standard' | 'comfortable'
```

- **Theme**: `light`, `dark` or `system`. In `system` mode, a `data-theme="dark"` or `data-theme="light"`
  attribute set by the host on `<html>` takes precedence over the OS preference.
- **Reduced motion**: `system` follows `prefers-reduced-motion`; `reduce` forces zero durations and cuts
  transitions/animations (including PrimeVue).
- **Reduced transparency**: `system` follows `prefers-reduced-transparency`; `reduce` makes every surface,
  control and tooltip opaque (alpha 1) and removes backdrop filters.
- **Density**: `compact`, `standard` or `comfortable`; scales control padding, navigation rows and table rows
  through tokens without changing typography.
- **Storage**: choices are persisted in `localStorage` with protected reads/writes; set `storage: null` to
  disable persistence.
- **Labels**: all visible component strings have English defaults (`DEFAULT_LABELS`) and can be overridden
  through `createSoftGlass({ labels })`. Injected labels are available from `useSoftGlass().labels`.

## Design tokens and customization

Design tokens are CSS custom properties in `@unas-ui/core/tokens.css`. The bundled
`@unas-ui/core/style.css` already includes them; import the standalone sheets only when building a custom
bundle:

```css
@import '@unas-ui/core/tokens.css';
@import '@unas-ui/core/base.css';
```

Override tokens after the Unas UI stylesheet to customize the theme. Light values live on `:root`, dark values
on `:root.unas-dark`:

```css
:root {
  --now: #3f678c;
  --now-line: #5e86ab;
  --now-wash: #5e86ab29;
}

:root.unas-dark {
  --now: #a8c4e0;
  --now-line: #8eb0d0;
  --now-wash: #8eb0d02e;
}
```

Token groups: primitive palettes (`--graphite-*`, `--stone-*`, `--sage-*`, `--sand-*`), semantic roles
(`--ink`, `--ink-2`, `--ink-3`, `--now`, `--attn`, `--fault`, `--success`, `--info`, surfaces, `--chart-*`),
materials (`--sg-glass`, `--sg-glass-strong`, `--sg-solid`, `--sg-well`, blur/saturation), field and focus
tokens (`--sg-field*`, `--focus-ring*`), elevation (`--sg-rim`, `--sg-lift`, `--sg-float`, `--sg-press`,
`--elevation-*`), radii (`--r-*`), typography (`--f-*`, `--t-*`, `--w-*`, `--lh-*`), spacing and density
(`--s1`…`--s8`, `--row`, `--sg-control-*`, `--sg-nav-item-h`) and motion (`--m-*`, `--ease*`, `--spring`).

Base utility classes (`sg-glass`, `sg-glass-strong`, `sg-solid`, `sg-well`, `sg-display`, `sg-title`,
`sg-heading`, `sg-eyebrow`, `sg-label`, `sg-caption`, `sg-lead`, `sg-meta`, `sg-mono`, `sg-numeric`,
`sg-link`, `sg-stack`, `sg-cluster`, `sg-divider`, `sg-visually-hidden`, `sg-skip`) live in `base.css`.

Fonts (Geist, Geist Mono, Instrument Serif) are self-hosted and bundled with the package; no external font
service is contacted.

Contrast utilities are available from `@unas-ui/core/contrast` (`contrastRatio`, `parseColor`, `flatten`,
`composite`, `AA_TEXT`, `AA_LARGE`).

## PrimeVue controls and Content-Security-Policy

PrimeVue 4.5.5 is styled by the `UnasSoftGlass` preset (derived from Aura). In its default styled mode,
PrimeVue injects `<style>` tags at runtime, which a strict `style-src 'self'` Content-Security-Policy rejects.
Unas UI therefore generates PrimeVue's theme and structural CSS at build time and ships it inside
`@unas-ui/core/style.css`; the runtime installs PrimeVue with `theme: 'none'` and neutralizes the duplicate
structural CSS loading.

Consequences for consumers:

- import `@unas-ui/core/style.css` once, and do not configure PrimeVue with another theme preset;
- do not pass PrimeVue's `dt` or `breakpoints` props (they inject runtime `<style>` tags);
- the public catalog of dressed controls is exported from `@unas-ui/core/catalog`:
  `button`, `checkbox`, `dialog`, `drawer`, `iconfield`, `inputicon`, `inputtext`, `menu`, `popover`, `select`,
  `selectbutton`, `toast`, `toggleswitch`; `v-tooltip` is registered by the runtime.

```ts
import Button from 'primevue/button'
import Select from 'primevue/select'
```

The generated theme is validated by the test suite against the sheets PrimeVue would inject with the same
preset. Because this mechanism relies on PrimeVue 4.5.5 internals (see `src/build/primevue-css.ts`), the peer
dependency is pinned to `4.5.5`; any upgrade requires re-validating `primevue-css.spec.ts` and the visual tests.

## Public exports

| Export                     | Contents                                                                                                                                                                                                                                                                           |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@unas-ui/core`            | `Sg*` components, `useSoftGlass`, `DEFAULT_LABELS`, `UNAS_UI_VERSION`, `displayedFactStatus`, and types (`NavGroup`, `NavItem`, `FactStatus`, `MarkKind`, `AmbianceName`, `ThemeMode`, `PreferenceMode`, `SoftGlassView`, `SoftGlassChoices`, `UnasLabels`, `UnasLabelOverrides`). |
| `@unas-ui/core/host`       | `createSoftGlass`, `THEME_STORAGE_KEY`, `SoftGlass`, `SoftGlassOptions` (host installation only).                                                                                                                                                                                  |
| `@unas-ui/core/style.css`  | Bundled fonts, tokens, base styles and generated PrimeVue theme.                                                                                                                                                                                                                   |
| `@unas-ui/core/tokens.css` | Standalone token sheet (light, dark and preference overrides).                                                                                                                                                                                                                     |
| `@unas-ui/core/base.css`   | Standalone base styles and utility classes.                                                                                                                                                                                                                                        |
| `@unas-ui/core/catalog`    | `PRIMEVUE_COMPONENTS`, `PRIMEVUE_DIRECTIVES`.                                                                                                                                                                                                                                      |
| `@unas-ui/core/contrast`   | WCAG contrast helpers.                                                                                                                                                                                                                                                             |

## Right-to-left (RTL)

Unas UI components use CSS logical properties and follow the writing direction inherited from the
document or any ancestor. Enable right-to-left layouts for Arabic, Hebrew or Persian by setting the
direction on `<html>`:

```html
<html dir="rtl" lang="ar"></html>
```

In RTL, `SgAppFrame` anchors its navigation and mobile drawer to the right edge (the drawer slides
in from the right), `SgNavRail` aligns items and indentation to the logical start with the collapsed
count and lock badges on the inline-end corner, `SgStepper`, `SgSpaceButton` and `SgFact` align text
and spacing logically, `SgCodeBlock` orders its header and actions logically while keeping the
code surface `dir="ltr"`, and `SgSplitView` and `SgToolbar` mirror horizontal arrow keys (and
pointer drags for `SgSplitView`). Centering
offsets (`left: 50%` with `translateX(-50%)`) and the physical safe-area insets in `SgAppFrame`
(`env(safe-area-inset-left/right)`), which are applied to their matching physical edges after the
logical padding, are kept physical on purpose.

Storybook includes a **Direction** (`LTR` / `RTL`) toolbar next to **Theme** and **Density**, plus a
`Patterns/RTL` example page and documentation covering activation, mirrored behaviour, `SgSplitView`
specifics and known limits.

## Compatibility

- Vue `^3.5.0`, PrimeVue `4.5.5`, TypeScript with `moduleResolution: "bundler"`.
- Node.js `^22.18.0` or `>=24.12.0` for building and contributing.
- Modern evergreen browsers (Chrome, Firefox, Safari). No Internet Explorer support.
- Client-side rendering. Server-side rendering is not validated in 0.1.0.
- Icons: `lucide-vue-next` (ISC) is an installed dependency of the package.
- Not included: routing, state management, forms validation, backend integrations, business logic.

## Examples

- [`examples/vite-vue`](examples/vite-vue): a minimal Vite + Vue 3 application using the host runtime, tokens,
  components and a token override. It is installed from the packed tarball and built by `npm run smoke` in CI.

## Storybook

The public Storybook is deployed at [unas-ui.damien.pw](https://unas-ui.damien.pw). It is built from `stories/` and `.storybook/` with Storybook 11 and the official Vue 3 + Vite integration; Storybook is a development-only dependency and is excluded from the published package. The preview toolbar exposes **Theme** (light/dark/system), **Density** and **Direction** (`LTR` / `RTL`, applied synchronously to `<html dir>`), so any story can be inspected in right-to-left mode.

```bash
npm run storybook        # local development server on port 6006
npm run build-storybook  # static production build in storybook-static/
```

A multi-stage `Dockerfile` builds the static site and serves it with unprivileged Nginx (read-only filesystem, compression, immutable asset caching, security headers and `/healthz`). CI validates the library, Storybook build and Docker image on every pull request; pushes to `main` publish a SHA-tagged image to GHCR and deploy to the VPS through a restricted SSH receiver. See [deploy/README.md](deploy/README.md) for the deployment and rollback procedure.

## Development

```bash
npm ci
npm run type-check
npm run lint
npm test
npm run build
npm run smoke
```

The test suite covers components, the theme runtime, token contrast guardrails, generated PrimeVue CSS
equality and label merging. CI runs formatting, lint, type-check, tests, library build, tarball generation and
the consumer smoke test.

## Contributing and license

Contributions are welcome; read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
Third-party attributions are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Unas UI is released under the [MIT License](LICENSE).
