# AGENTS.md

Guidelines for coding agents working in `blueheart0/color-picker`.

- **Architecture**: `packages/core` holds all framework-agnostic color math, parsing, `ColorController`, keyboard helpers, and the self-contained stylesheet `src/styles.css`. `packages/{react,vue,svelte}` are thin wrappers sharing identical `cp-*` classes and `data-slot` attributes.
- **Formatting & linting**: Biome (`pnpm lint` / `pnpm format`). Keep `pnpm lint` at 0 errors and 0 warnings.
- **Verification gates**: Run `pnpm build && pnpm typecheck && pnpm lint && pnpm test:coverage && pnpm check:packages && pnpm check:release` before pushing.
- **Packaging**: All 4 packages stay on the exact same semver version and must pass both `publint --strict` and `attw --profile esm-only`.
- **Styles**: Do not require consumer Tailwind `@source` scanning. Add visual changes to `packages/core/src/styles.css` so all packages stay visually identical.
