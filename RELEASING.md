# Releasing Unas UI

## Versioning

Unas UI follows Semantic Versioning. Before `1.0.0`, a minor bump may include a breaking change announced in
`CHANGELOG.md`; patch releases remain backwards compatible.

## Checklist

1. Update `version` in `package.json` and `UNAS_UI_VERSION` in `src/index.ts`.
2. Update `CHANGELOG.md`.
3. Run `npm ci && npm run format:check && npm run lint && npm run type-check && npm test && npm run build && npm run smoke`.
4. Commit, then create an annotated tag `vX.Y.Z` and push the tag.
5. The `Release` GitHub Actions workflow builds and tests the tag, attaches the npm tarball
   (`unas-ui-core-X.Y.Z.tgz`) to the GitHub release and publishes the package to the npm registry.

## Current publication status (0.1.0)

- Repository: <https://github.com/MariusDAMIEN/unas-ui> (public).
- GitHub release `v0.1.0` provides the installable tarball
  `https://github.com/MariusDAMIEN/unas-ui/releases/download/v0.1.0/unas-ui-core-0.1.0.tgz`.
- **npm registry publication is blocked in the initial environment**:
  - the local npm client is not authenticated (`npm whoami` fails with `ENEEDAUTH`), so `npm publish`
    cannot be executed from the release workstation;
  - the package name `@unas-ui/core` is available on the registry (HTTP 404 for the package and scope), but
    publishing a scoped package requires an npm account/organization that owns the `@unas-ui` scope. The
    npm pages for the scope/user `unas-ui` are not accessible without authenticating; the scope must be
    claimed by creating an npm organization named `unas-ui` (or publishing under an account that owns it).
- To unblock npm publication:
  1. Create the npm organization/scope `unas-ui` (public packages) or grant publish rights on that scope.
  2. Add a granular npm automation token with publish permission as the `NPM_TOKEN` repository secret in
     GitHub (Settings → Secrets and variables → Actions).
  3. Push a new tag (or re-run the `Release` workflow for the tag). The workflow runs
     `npm publish --provenance --access public` and the npm package becomes the primary distribution;
     consumers can then depend on `"@unas-ui/core": "^0.1.0"`.
- Until then, consumers install the exact GitHub release tarball URL, which is version-identifiable and does
  not rely on a local checkout path.
