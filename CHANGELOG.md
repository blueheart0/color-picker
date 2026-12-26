# Changelog

[한국어](./CHANGELOG.ko.md)

All notable changes to the `@blueheart0/color-picker-*` packages are recorded here. The packages are released together
and always share the same version. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.4.3] - 2026-12-26

### Added

- `toSafeCssColor(input, fallback)` helper exported from `@blueheart0/color-picker-core`, used across all React, Vue 3, and Svelte inline `backgroundColor` / `color` bindings to prevent CSS `url(...)` injection and external resource exfiltration.
- Re-entrant subscriber guard with listener snapshot iteration in `ColorController.commit()`.
- Popover `focusout` dismissal across React, Vue 3, and Svelte (`ColorPickerPopover`, `ColorInput`) when focus leaves both the trigger and dialog without stealing focus back (preserving `Escape` focus restoration).
- Optional `id` prop on Svelte `ColorPickerPopover` and `ColorInput` for deterministic SSR dialog IDs.

### Fixed

- SSR hydration mismatches in Vue 3 (`useId()` with Vue 3.4 mount fallback via `useDialogId`) and Svelte (removed shared module-level counter mutation during SSR).
- Svelte `onChangeEnd` callback parity across all 9 picker/form components, now passing `(value, snapshot)` matching React and Vue 3 (while keeping the `changeEnd` event detail backward-compatible).
- Unified `ColorInput` default `variant` to `"chrome"` across React, Vue 3, and Svelte.
- Storybook controls parity in Vue 3 and Svelte (`Chrome` `contrastAgainst`, Vue `WithAlpha` `modelValue`, Svelte `Controlled` `recentColors`).
- Updated shadcn registry descriptions to `EN/KO/JA/ZH/AR i18n with RTL`.
- Pinned all GitHub Actions in `ci.yml`, `pages.yml`, and `release.yml` to verified commit SHAs and added idempotent `npm view` checks in `release.yml` so partial publish retries safely skip already-published packages.

## [0.4.2] - 2026-12-26

### Added

- Windows High Contrast / Forced Colors support (`@media (forced-colors: active)`) in `@blueheart0/color-picker-core/styles.css`, preserving color-bearing tracks and swatches (`forced-color-adjust: none`) while ensuring visible `Highlight`/`Canvas` borders, thumbs, and focus rings.
- Coarse-pointer touch target sizing (`@media (pointer: coarse)`) enforcing WCAG 2.5.8 (≥ 24px) minimum hit targets for compact swatch controls, plus a `.cp-sr-only` visually-hidden utility class.
- Popover focus management on open (WCAG 2.4.3): `ColorPickerPopover` moves focus to the first focusable control (or `tabindex="-1"` dialog fallback) when opened across React, Vue 3, and Svelte while keeping Escape/dismiss trigger focus restoration.
- Unit-formatted `aria-valuetext` on `HueSlider` (`°`), `AlphaSlider` (`%`), and `ColorWheel` (`°`, fixing Svelte parity), plus polite `aria-live="polite"` copy confirmation in `ColorInput` across React, Vue 3, and Svelte.
- Semantic `role="group"` with localized `aria-label` (`recentColors` / `colorSwatches`) on `.cp-recent`, `.cp-swatch-grid`, `.cp-swatches-matrix`, and `.cp-slider-strip` across all three frameworks.
- GitHub Pages site (`apps/site`) accessibility improvements: skip link (`#main-content`), `th[scope="col"]` on API/variant tables, and WAI-ARIA `role="tablist"` keyboard navigation (`ArrowLeft`/`ArrowRight`/`Home`/`End` + roving `tabIndex`).
- Release check guard in `scripts/check-release.mjs` verifying that `apps/site/src/App.tsx`'s version badge stays in sync with package versions.

### Changed

- Changed `ContrastBadge` from `role="status"` to `role="group"` (keeping `aria-label`) across React, Vue 3, and Svelte to avoid excessive screen-reader announcements during continuous color drags.
- Fixed Svelte `ColorInput` input `aria-label` to use `formatValue(outputFormat)` for parity with React and Vue 3.

## [0.4.1] - 2026-12-25

### Added

- Motion custom properties (`--cp-duration-fast`, `--cp-duration-normal`, `--cp-ease-out`) in `@blueheart0/color-picker-core/styles.css`.
- Directional popover entry and exit animations (`cp-popover-in-bottom`/`top`, `cp-popover-out-bottom`/`top`, `data-closing="true"`) with `180deg` trigger chevron rotation across React, Vue 3, and Svelte (`ColorPickerPopover`, `ColorInput`).
- Drag-aware thumb sliding: `.cp-sv-thumb` and `.cp-wheel-thumb` smoothly slide (`90ms`) on preset clicks and keyboard steps, while `data-dragging="true"` disables `left`/`top` transitions during pointer drags for instant tracking.
- Micro-interactions for buttons, range slider thumbs (hover/active halo & scale), inputs, swatches, active checkmarks (`cp-check-pop`), format switches (`cp-format-in`), copy confirmation (`data-copied="true"`), and `ContrastBadge` color transitions, all respecting `prefers-reduced-motion`.
- Smooth variant transitions and button/chip/preset press feedback in the GitHub Pages playground, plus Playwright browser assertions for popover motion, exit detachment, `data-dragging`, and reduced-motion fade fallback.

## [0.4.0] - 2026-12-24

### Added

- Built-in Japanese (`"ja"`), Chinese (`"zh"`), and Arabic (`"ar"`) locales alongside English and Korean (`ColorPickerLocale = "en" | "ko" | "ja" | "zh" | "ar"`), including screen-reader color descriptions (`describeColor`) with Arabic post-nominal adjective order.
- Full RTL support across core, CSS, and all React, Vue 3, and Svelte components:
  - Exported `ColorPickerDirection` (`"ltr" | "rtl"`) and `getLocaleDirection(locale)` (`"ar"` → `"rtl"`, others → `"ltr"`).
  - Optional `dir` prop across all framework components with automatic `dir="rtl"` for `locale="ar"`, DOM inheritance otherwise, and explicit override support.
  - RTL-aware `computePopoverPosition(..., { dir })` flipping logical `align="start"` / `"end"`, plus runtime computed direction detection in `ColorPickerPopover` and `ColorInput`.
  - Automatic `to left` Hue and Alpha slider track gradient reversal under `[dir="rtl"]` (via `--cp-gradient-dir` inheritance, safe with Vite/LightningCSS) and LTR BiDi isolation (`direction: ltr; unicode-bidi: isolate`) on color code inputs, numeric channels, contrast ratios, and 2D SV/wheel coordinates.
- Localized all 10 numeric channel ARIA labels (`red`, `green`, `blue`, `alphaPercentage`, `hueChannel`, `saturationPercentage`, `lightnessPercentage`, `oklchLightnessPercentage`, `oklchChroma`, `oklchHue`) and added an overridable `labels.describeColor` hook for custom languages.
- Added `vitest-cucumber` BDD specs (`pnpm test:bdd`) and Stryker mutation testing suites (`pnpm test:mutation`, `pnpm test:mutation:bdd`) for `@blueheart0/color-picker-core`, expanded Vue 3 & Svelte component tests, and added real-browser Chromium RTL assertions in `scripts/browser-checks.mjs`.
- Updated the GitHub Pages playground with EN/KO/JA/ZH/AR locale + `dir` (`Auto`/`LTR`/`RTL`) controls and synchronized React, Vue 3, and Svelte Storybooks with live args forwarding plus `JapaneseLocale`, `ChineseLocale`, `ArabicRtlLocale`, and `RtlPopoverAndInput` stories.

### Fixed

- Replaced physical `margin-left` with logical `margin-inline-start` on `.cp-popover-chevron` for clean RTL trigger alignment.

## [0.3.0] - 2026-12-20

### Added

- Native `OKLCH`/`OKLCHA` support (`rgbToOklch`, `oklchToRgb`, `formatOklch`, `parseColor` for `oklch(...)` and `"transparent"`, `ColorController.setOklch`, `ColorSnapshot.oklcha`/`oklchString`, and `formatSnapshot`).
- `onChangeEnd` / `changeEnd` commit callback with full `ColorSnapshot` payload and `outputFormat` (`"hex" | "rgb" | "hsl" | "oklch"`) across React, Vue 3, and Svelte.
- `<ColorInput />` form-ready component (`name` hidden input, `copyable`, `clearable`, `allowEmpty`, popover trigger) across React, Vue 3, and Svelte.
- `ColorWheel` primitive and `WheelColorPicker` layout across React, Vue 3, and Svelte (`pointToWheelHue`, `wheelHueThumbPosition`, `stepHueFromKey`).
- Real-time WCAG `ContrastBadge` component (`getContrastRatio`, `getContrastReport`, `contrastAgainst` prop) across React, Vue 3, and Svelte.
- Built-in `locale` (`"en" | "ko"`), `labels` overrides, and `describeColor` screen-reader descriptions (`packages/core/src/i18n.ts`).
- `Shift + ArrowUp/Down` 10× numeric channel stepping via `stepChannelFromKey`.
- Enforced Vitest coverage thresholds (`statements: 92`, `branches: 84`, `functions: 95`, `lines: 95`), Playwright real-browser check script (`pnpm test:browser`), and static shadcn CLI registry generator (`pnpm build:registry`, `apps/site/public/r/*.json`).
- New Storybook stories (`Wheel`, `ColorInputField`, `ContrastChecker`, `KoreanLocale`) across React, Vue 3, and Svelte, plus playground `OKLCH` inspector, contrast toggle, and shadcn install snippet.

## [0.2.0] - 2026-12-20

### Added

- Five new picker layouts (`ChromeColorPicker`, `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`), six composable primitives (`ColorArea`, `HueSlider`, `AlphaSlider`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`), and viewport-aware `ColorPickerPopover` trigger across React, Vue 3, and Svelte.
- HSL/HSLA conversion, parsing, formatting (`hsvToHsl`, `hslToHsv`, `formatHsl`, `ColorController.setHsl`), WCAG contrast helper (`getContrastColor`), color equality (`isSameColor`), built-in palettes (`COMPACT_PALETTE`, `CIRCLE_PALETTE`, `SWATCH_GROUPS`, `getSliderSwatches`), and `computePopoverPosition` in `@blueheart0/color-picker-core`.
- Self-contained `styles.css` exported from all 4 packages (`./styles.css`) with `--cp-*` custom properties, automatic shadcn/ui variable bridging, dark-mode checkerboard/surface fallbacks, and built-in theme presets (`neutral`, `ocean`, `emerald`, `amber`, `rose`).
- `disabled` and `theme` props across React, Vue 3, and Svelte wrappers, plus `A%` numeric alpha channel input when `enableAlpha` is enabled.
- `stepSVFromKey` helper in `@blueheart0/color-picker-core` supporting `Arrow*`, `Home`, `End`, `PageUp`, and `PageDown`.
- Component rendering, interaction, and `axe-core` accessibility tests for React, Vue 3, and Svelte, plus full `attw --profile esm-only` checks in `scripts/check-packages.mjs`.
- Upgraded interactive docs & playground site with light/system/dark toggle, EN/KO switcher, color inspector, and live framework snippet generator.

### Fixed

- Typing a 6-digit hex code (e.g. `#abcdef`) no longer gets overwritten mid-typing when passing through `#abc`.
- `clamp()` and `pointToSV()` now guard against `NaN`, `Infinity`, and zero-sized bounding rects.
- Range slider thumbs are vertically centered across WebKit and Firefox; alpha slider no longer leaves baseline gap below the track.
- EyeDropper support detection is now SSR-safe (deferred to client mount) with an inline SVG pipette icon.
- Pointer cancel / lost pointer capture now safely reset dragging state; keyboard range changes commit to `recentColors`.
- Fixed `attw --profile esm-only` resolution for `@blueheart0/color-picker-vue` and `@blueheart0/color-picker-svelte`.

## [0.1.0] - 2026-12-20

### Added

- `@blueheart0/color-picker-core`: HSV/RGB/HEX conversion, color string parser, `ColorController`, EyeDropper and recent-color helpers.
- `@blueheart0/color-picker-react`, `-vue`, `-svelte`: shadcn-styled color picker with saturation/brightness area, hue and alpha sliders, HEX/RGB inputs, EyeDropper and recent colors.
