# Changelog

All notable changes to Unas UI are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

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
