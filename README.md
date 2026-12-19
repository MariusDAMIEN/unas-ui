# Unas UI

**Open source. Glass-native design for Vue 3.**

**Documentation:** [unas-ui.damien.pw](https://unas-ui.damien.pw) — interactive Storybook covering foundations, components, PrimeVue controls and patterns.

Unas UI is a glass-native design system for Vue 3 applications, built on PrimeVue 4.5.5 and TypeScript. Its
**Soft Glass** language — warm ivory and stone, graphite ink, sage accents, sand attention marks — is carried by
an optical material system (five glass materials, light and depth), physical motion with profiles, accessible
dependency-free charts, provider-agnostic AI interface components and a dressed PrimeVue catalogue.

- **Glass-native** — `soft`, `frosted`, `crystal`, `smoked` and `solid` materials, a 0–5 optical depth scale,
  rim light lit from a global light direction, optional pointer-reactive and liquid light.
- **Motion-first** — `static | subtle | expressive | immersive` profiles, physical springs as CSS `linear()`
  tokens, presence/stagger/reveal/number/text primitives, FLIP and pointer directives. Reduced motion always wins.
- **Enterprise-ready** — WCAG 2.2 AA tested in light and dark (axe), RTL, reduced transparency, high contrast,
  SSR-safe, strict-CSP-friendly, tree-shakeable entries with enforced size budgets.
- **AI-native** — `llms.txt`, `llms-full.txt`, `metadata/components.json` and `AGENTS.md`, generated from the
  sources and checked in CI.

The package `@unas-ui/core` is framework-native to Vue 3 (it is not a multi-framework abstraction): tokens,
a host runtime for theme and accessibility preferences, self-hosted fonts, a dress-up preset for PrimeVue
controls, and a set of accessible Vue components.

> **Status: 0.3.0 (unreleased, on the `feat/unas-ui-v0.3-overhaul` branch).** The latest published release is
> 0.2.2 (GitHub release tarball; npm publication pending). The API is tested but may evolve before 1.0.0.
> Minor releases before 1.0.0 may contain breaking changes documented in the [changelog](CHANGELOG.md).

## Contents

- [Installation](#installation)
- [Quick start](#quick-start)
- [Components](#components)
- [Glass, motion, effects, charts and AI](#glass-motion-effects-charts-and-ai)
- [Building with AI agents](#building-with-ai-agents)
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

### Installing the current 0.2.2 release

The npm registry publication is prepared in the release workflow but the `@unas-ui` npm scope still needs
to be claimed and an `NPM_TOKEN` secret configured (see [RELEASING.md](RELEASING.md) for the exact status).
Until the package is published on npm, install the exact version-identifiable tarball attached to the GitHub
release:

```bash
npm install github:MariusDAMIEN/unas-ui#v0.2.2
# or directly the release tarball:
npm install https://github.com/MariusDAMIEN/unas-ui/releases/download/v0.2.2/unas-ui-core-0.2.2.tgz
```

Once published, `npm install @unas-ui/core` and `"@unas-ui/core": "^0.2.2"` are the standard distribution.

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
application routing, API calls, authentication or business rules. The complete, always-current API (props,
defaults, events, slots) is generated in [`llms-full.txt`](llms-full.txt) and
[`metadata/components.json`](metadata/components.json); a one-line index is in [`llms.txt`](llms.txt).

| Area                  | Components                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Glass & layout        | `SgSurface`, `SgCard`, `SgBentoGrid`, `SgBentoItem`, `SgSplitView`, `SgAppFrame`, `SgAmbientLight`                        |
| Navigation & commands | `SgNavRail`, `SgDock`, `SgToolbar`, `SgCommandPalette`, `SgContextMenu`, `SgStepper`, `SgBrand`, `SgSpaceButton`, `SgKbd` |
| Page structure        | `SgPageHeader`, `SgSectionHeader`, `SgEmptyState`                                                                         |
| Feedback & status     | `SgAlert`, `SgMark`, `SgFact`, `SgTimeline`                                                                               |
| Data display          | `SgStat`, `SgDescriptionList`, `SgCodeBlock`, `SgIconChip`, `SgFlow`, `SgDiagram`                                         |
| Forms                 | `SgField` (wired to native or PrimeVue controls)                                                                          |
| Motion                | `SgPresence`, `SgStagger`, `SgReveal`, `SgAnimatedNumber`, `SgAnimatedText`                                               |
| Charts (`/charts`)    | `SgLineChart`, `SgSparkline`, `SgDonutChart`, `SgProgressRing`, `SgBarChart`                                              |
| AI (`/ai`)            | `SgChatContainer`, `SgChatMessage`, `SgPromptInput`, `SgToolCall`, `SgTokenUsage`                                         |
| Effects (`/effects`)  | `SgAurora`, `SgParticleField`, `SgSpotlight`, `SgGlowBorder`, `SgShimmerText`                                             |

Dressed PrimeVue controls in the public catalog: accordion, autocomplete, avatar, breadcrumb, button,
buttongroup, checkbox, datatable, datepicker, dialog, drawer, fileupload, iconfield, inputicon, inputnumber,
inputotp, inputtext, menu, message, multiselect, paginator, password, popover, progressbar, radiobutton,
select, selectbutton, skeleton, slider, splitbutton, tabs, tag, textarea, timeline, toast, togglebutton,
toggleswitch, tooltip and the `v-tooltip` directive (see
[PrimeVue controls](#primevue-controls-and-content-security-policy)).

## Glass, motion, effects, charts and AI

```vue
<script setup lang="ts">
import { SgCard, SgReveal, SgSurface } from '@unas-ui/core'
import { SgLineChart } from '@unas-ui/core/charts'
import { SgPromptInput } from '@unas-ui/core/ai'
import { SgAurora } from '@unas-ui/core/effects'
</script>

<template>
  <section class="hero">
    <SgAurora />
    <SgReveal>
      <SgCard material="frosted" title="Traffic" eyebrow="Last 7 days">
        <SgLineChart
          label="Requests per day"
          :labels="days"
          :series="[{ name: 'Requests', values }]"
          area
        />
      </SgCard>
    </SgReveal>
    <SgSurface material="smoked" :depth="5" reactive>
      <SgPromptInput v-model="prompt" @submit="send" />
    </SgSurface>
  </section>
</template>
```

- **Materials:** choose by role — `soft` (cards, navigation), `frosted` (menus, overlays), `crystal` (hero
  accents), `smoked` (dark islands), `solid` (tables, reading). Rim and sheen are a documented lighting
  approximation, not an optical simulation. Every material is opaque under reduced transparency.
- **Motion profiles:** `useSoftGlass().choices.motionProfile = 'expressive'`. Springs:
  `transition: translate var(--spring-gentle-duration) var(--spring-gentle)` or
  `animate(el, frames, { spring: 'bouncy' })`.
- **Effects** are decorative and opt-in: they pause off-screen and in hidden tabs and freeze under reduced motion.
- **Charts** have no dependency, render a data table for assistive technologies and are keyboard explorable.
- **AI components** are provider-agnostic: they render what you pass and emit `submit` / `stop` / `select`.

Explore everything in Storybook: **Showcases → Home**, **Labs → Glass Lab** and **Labs → Motion Lab**.

## Building with AI agents

Point your coding agent at `node_modules/@unas-ui/core/llms.txt` and `AGENTS.md`. They are generated from the
sources (`npm run metadata`) and verified in CI (`npm run metadata:check`), so they never drift from the API.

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

Fonts (Geist, Geist Mono, Belleza) are self-hosted and bundled with the package; no external font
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

| Export                                   | Contents                                                                                                                                                                                                                                                                           |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@unas-ui/core`                          | `Sg*` components, `useSoftGlass`, `DEFAULT_LABELS`, `UNAS_UI_VERSION`, `displayedFactStatus`, and types (`NavGroup`, `NavItem`, `FactStatus`, `MarkKind`, `AmbianceName`, `ThemeMode`, `PreferenceMode`, `SoftGlassView`, `SoftGlassChoices`, `UnasLabels`, `UnasLabelOverrides`). |
| `@unas-ui/core/charts`                   | Dependency-free SVG charts (`SgLineChart`, `SgSparkline`, `SgDonutChart`, `SgProgressRing`, `SgBarChart`) and geometry helpers.                                                                                                                                                    |
| `@unas-ui/core/ai`                       | Provider-agnostic AI interface components and their types.                                                                                                                                                                                                                         |
| `@unas-ui/core/effects`                  | Opt-in decorative effects and the pointer directives.                                                                                                                                                                                                                              |
| `@unas-ui/core/glass.css` / `motion.css` | Standalone material and motion preset sheets (already included in `style.css`).                                                                                                                                                                                                    |
| `@unas-ui/core/components.json`          | Generated machine-readable component catalogue.                                                                                                                                                                                                                                    |
| `@unas-ui/core/host`                     | `createSoftGlass`, `THEME_STORAGE_KEY`, `SoftGlass`, `SoftGlassOptions` (host installation only).                                                                                                                                                                                  |
| `@unas-ui/core/style.css`                | Bundled fonts, tokens, base styles and generated PrimeVue theme.                                                                                                                                                                                                                   |
| `@unas-ui/core/tokens.css`               | Standalone token sheet (light, dark and preference overrides).                                                                                                                                                                                                                     |
| `@unas-ui/core/base.css`                 | Standalone base styles and utility classes.                                                                                                                                                                                                                                        |
| `@unas-ui/core/catalog`                  | `PRIMEVUE_COMPONENTS`, `PRIMEVUE_DIRECTIVES`.                                                                                                                                                                                                                                      |
| `@unas-ui/core/contrast`                 | WCAG contrast helpers.                                                                                                                                                                                                                                                             |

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
- Server-side rendering: the runtime and components are SSR-safe (unit-tested without a DOM); end-to-end
  hydration of a Nuxt/Vue SSR application is not yet validated.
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
npm run metadata:check   # generated llms.txt / components.json are current
npm run build
npm run budgets          # gzip size budgets per entry
npm run smoke            # packed tarball installed in a fresh Vite app
npm run build-storybook && npm run test:e2e
```

Unit tests cover components, the runtime, motion physics, shared observers and pointer cleanup, material
legibility (contrast with tints composited), token sync, SSR without a DOM, generated metadata and scoped-CSS
guardrails. E2E runs axe (WCAG 2.2 AA) in light and dark, overflow checks from 320 to 1920 px and real-browser
glass/motion checks. CI runs all of the above.

## Contributing and license

Contributions are welcome; read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
Third-party attributions are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Unas UI is released under the [MIT License](LICENSE).
