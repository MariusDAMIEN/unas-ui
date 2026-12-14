# Contributing to Unas UI

Thank you for considering a contribution. Unas UI aims to be a small, durable, accessible design system.

## Development setup

Requirements: Node.js `^22.18.0` or `>=24.12.0` (the CI uses Node 24).

```bash
npm ci
npm run type-check
npm run lint
npm test
npm run build
npm run smoke   # packs the library, installs it in a blank project and builds that project
```

`npm run build` runs Vite in library mode, emits TypeScript declarations and copies the standalone CSS
sheets into `dist/`. `npm run smoke` must be run after a build.

The minimal consumer example lives in `examples/vite-vue/`. After `npm run build`, run
`npm install --prefix examples/vite-vue && npm run build --prefix examples/vite-vue` to inspect it locally.

## Pull requests

- Work on a feature branch and keep commits small and focused.
- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `test:`,
  `chore:`...).
- Do not add attribution trailers or AI co-author lines to commits or pull requests.
- Run `npm run format:check`, `npm run lint`, `npm run type-check`, `npm test`, `npm run build` and
  `npm run smoke` before opening a pull request.
- Do not disable tests or mask failures. New behavior requires tests.
- Never commit secrets, tokens, private URLs, or real user data. Use synthetic fixtures only.

## Design and API guidelines

- Preserve accessibility: keyboard operation, focus visibility, accessible names and WCAG 2.2 AA contrast
  are part of the contract. Changes to colors must keep the token contrast guardrails passing.
- Use the existing Soft Glass tokens (`src/styles/tokens.css`) rather than hard-coded values where possible.
- Keep the public API small and documented. New exports must be added to `src/index.ts`, the README and
  covered by tests when they add behavior.
- Keep components presentation-only: no application API calls, routing, authentication, or business rules.
- Localized visible strings belong in `src/labels.ts` so applications can override them.
- CSS must remain compatible with a strict `style-src 'self'` Content-Security-Policy. Do not introduce
  runtime `<style>` injection; PrimeVue CSS is generated at build time.
- Before version 1.0, minor versions may contain breaking changes with a changelog note; patch versions are
  backwards compatible.

## Adding a PrimeVue control to the catalog

1. Validate the control's appearance and accessibility in a local playground using the preset.
2. Add it to `src/primevue-catalog.ts`.
3. Run tests: `primevue-css.spec.ts` verifies the generated stylesheet matches PrimeVue's own injection.
4. Document the control in the README if it requires specific usage rules.

## Release process

See [RELEASING.md](RELEASING.md). Releases are cut from a `vX.Y.Z` tag; the release workflow verifies the
repository, creates the GitHub release with the npm tarball, and publishes to npm when credentials are
configured.
