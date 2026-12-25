# Releasing

All four packages share one version and are published together.

1. Bump `version` in `packages/*/package.json` (all four the same).
2. In `CHANGELOG.md` and `CHANGELOG.ko.md`, rename `[Unreleased]` content into a `## [x.y.z] - YYYY-MM-DD` section.
3. Audit and update every external-facing surface: `README.md`/`README.ko.md`, `packages/*/README.md`, `docs/*.md`/`docs/*.ko.md`, all 3 Storybooks (`apps/storybook-{react,vue,svelte}`), the GitHub Pages site (`apps/site`, including the version badge and examples), and the shadcn registry (`pnpm build:registry`).
4. `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm check:packages && pnpm check:release`.
5. Merge to `main`, then run **Actions → Release → Run workflow**. Without "publish" it is a dry run
   (`pnpm publish --dry-run`). With "publish" on it publishes to npm with provenance, pushes the tag `vX.Y.Z` and
   creates a GitHub release from the changelog section.

Setup, once:

- npm: create an automation token and add it as the `NPM_TOKEN` secret of the `npm` environment
  (Settings → Environments → npm). Optionally add required reviewers to that environment.
- GitHub Pages: Settings → Pages → Source: **GitHub Actions**.
