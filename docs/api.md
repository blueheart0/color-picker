# API Reference

[한국어](./api.ko.md)

All **17 components** (7 presets, 2 form/trigger components, and 8 primitives) are exported symmetrically from `@blueheart0/color-picker-react`, `@blueheart0/color-picker-vue`, and `@blueheart0/color-picker-svelte`.

## Shared Props & Events

| Prop / Event                | Type                                               | Description                                                                                                                                                                                        |
| --------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value` / `defaultValue`    | `string`                                           | Controlled / uncontrolled color value. Vue uses `v-model` and Svelte uses `bind:value`.                                                                                                            |
| `outputFormat`              | `"hex" │ "rgb" │ "hsl" │ "oklch"`                  | Format of emitted values (`onChange`, `onChangeEnd`/`changeEnd`, `v-model`, `bind:value`). Default `"hex"`. Vue prop is `output-format`.                                                           |
| `enableAlpha`               | `boolean`                                          | Includes alpha in editing, sliders, and emitted values.                                                                                                                                            |
| `onChangeEnd` / `changeEnd` | `(value: string, snapshot: ColorSnapshot) => void` | Fires once per committed interaction (pointer up, key commit, Enter/blur, preset click) with the formatted value and full snapshot. React/Svelte prop `onChangeEnd`; Vue/Svelte `changeEnd` event. |
| `locale`                    | `"en" │ "ko" │ "ja" │ "zh" │ "ar"`                 | Built-in English/Korean/Japanese/Chinese/Arabic UI and screen-reader labels (including all numeric channels). `"ar"` automatically enables RTL. Default `"en"`.                                    |
| `dir`                       | `"ltr" │ "rtl"`                                    | Optional layout/text direction override. Defaults to `"rtl"` when `locale="ar"`, otherwise inherits from the surrounding DOM.                                                                      |
| `labels`                    | `Partial<ColorPickerLabels>`                       | Per-key overrides (including custom `describeColor`) merged over `getLabels(locale)` for any language.                                                                                             |
| `contrastAgainst`           | `string`                                           | Background color (any `parseColor` format). Renders a live WCAG `ContrastBadge` on `ColorPicker`, `ChromeColorPicker`, `WheelColorPicker`, `ColorPickerPopover`, and `ColorInput`.                 |
| `name`                      | `string`                                           | Renders a hidden `<input name>` for form submission (`ColorPicker`, `ColorInput`). Vue prop is `name`.                                                                                             |
| `clearable`                 | `boolean`                                          | `ColorInput` only: shows a clear button that emits an empty value.                                                                                                                                 |
| `copyable`                  | `boolean`                                          | `ColorInput` only: shows a copy button for the current value.                                                                                                                                      |
| `allowEmpty`                | `boolean`                                          | `ColorInput` only: allows an empty string value instead of reverting invalid input.                                                                                                                |
| `disabled`, `theme`         | `boolean`, `ColorPickerTheme`                      | Disables interaction and selects a built-in theme (`neutral`, `ocean`, `emerald`, `amber`, `rose`).                                                                                                |

## Presets (7)

| Component             | Description                                                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ColorPicker`         | Sketch-style editor: 2D SV area, Hue/Alpha sliders, EyeDropper, HEX + RGB/A% inputs, recent colors, and optional WCAG contrast badge.                   |
| `ChromeColorPicker`   | Compact inspector: full-bleed SV area, circle swatch + stacked Hue/Alpha sliders, `HEX ↔ RGB ↔ HSL ↔ OKLCH` format toggle, and optional contrast badge. |
| `WheelColorPicker`    | Circular hue wheel with embedded 2D SV area, optional Alpha slider, `HEX ↔ RGB ↔ HSL ↔ OKLCH` format input, and optional contrast badge.                |
| `CompactColorPicker`  | 24-color square palette grid + inline `#HEX` footer.                                                                                                    |
| `CircleColorPicker`   | 14-color circular swatch grid with automatic WCAG contrast check marks.                                                                                 |
| `SwatchesColorPicker` | 8 color families × 5 shade levels matrix (`groups` customizable).                                                                                       |
| `SliderColorPicker`   | Ultra-slim Hue slider + 6 hue-derived tint/shade chips.                                                                                                 |

## Form & Trigger Components (2)

| Component            | Description                                                                                                                                                                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ColorInput`         | Form-ready color input: swatch trigger + typed field (HEX/RGB/HSL/OKLCH parsing) opening any preset via `variant` (default `"chrome"`), hidden `name` input, optional `clearable`, `copyable`, `allowEmpty`, live contrast badge, and SSR-safe dialog IDs.                   |
| `ColorPickerPopover` | Trigger button (`[■ #HEX]`) opening any preset (`variant`) or custom children/slot in a viewport-aware popover (`Escape` closes & restores focus, outside click & external `focusout` close, SSR-safe dialog IDs). Supports `side`/`align`, `locale`, and `contrastAgainst`. |

## Composable Primitives (8)

- `ColorArea`: 2D saturation/value board with pointer capture & keyboard navigation (`Arrow*`, `Home`, `End`, `PageUp`, `PageDown`).
- `HueSlider`: single-element rainbow `<input type="range">` with solid thumb color preview.
- `AlphaSlider`: single-element checkerboard + gradient `<input type="range">`.
- `ColorWheel`: circular hue ring with pointer capture and keyboard navigation (`Arrow*`, `Shift + Arrow*` 15° steps, `PageUp`/`PageDown`, `Home`/`End`), with optional children rendered in the center.
- `ColorSwatch`: checkerboard-backed preview swatch (square or `circle`).
- `SwatchGrid`: square/circle swatch grid with automatic contrast check marks.
- `ColorFormatInput`: `HEX` / `RGB(A)` / `HSL(A)` / `OKLCH(A)` input bar with optional format switcher (`HEX ↔ RGB ↔ HSL ↔ OKLCH`).
- `ContrastBadge`: live WCAG 2.1 contrast ratio and `AAA` / `AA` / `AA Large` / `Fail` badge for a foreground/background pair.

## Accessibility

- `HueSlider`, `AlphaSlider`, and `ColorWheel` expose unit-formatted `aria-valuetext` (`°`, `%`).
- `ColorInput` announces copy confirmation via a visually-hidden `aria-live="polite"` region (`.cp-sr-only`).
- `ContrastBadge` uses `role="group"` with `aria-label` (avoiding noisy live announcements while dragging).
- Recent colors (`.cp-recent`) and swatch containers (`.cp-swatch-grid`, `.cp-swatches-matrix`, `.cp-slider-strip`) use `role="group"` with localized `aria-label` (`recentColors` / `colorSwatches`).
- `ColorPickerPopover` and `ColorInput` move focus into the first focusable control (or dialog fallback) on open, dismiss on external `focusout` without stealing focus, and restore focus to the trigger on `Escape`.

## Core Exports (`@blueheart0/color-picker-core`)

- `ColorController`: `setSV`, `setHue`, `setAlpha`, `setRgb`, `setHsl`, `setOklch`, `setColor`, `subscribe`, `snapshot` (`hex`, `hexa`, `rgbString`, `hslString`, `oklchString`, `hsva`, `rgba`, `hsla`, `oklcha`).
- Conversion, formatting & parsing: `parseColor` (HEX/RGB/HSL/OKLCH/`transparent`), `toSafeCssColor`, `hsvToRgb`, `rgbToHsv`, `hsvToHsl`, `hslToHsv`, `rgbToOklch`, `oklchToRgb`, `rgbaToHex`, `formatRgb`, `formatHsl`, `formatOklch`, `formatSnapshot`, `snapshotFrom`, `clamp`.
- Contrast & comparison: `getRelativeLuminance`, `getContrastRatio`, `getContrastReport`, `getContrastColor`, `isSameColor`.
- Localization & RTL: `getLabels`, `describeColor`, `getLocaleDirection` (EN/KO/JA/ZH/AR labels, numeric channel ARIA labels, screen-reader color descriptions, auto-RTL for `"ar"`, and `labels.describeColor` custom hook).
- Palettes & popover layout: `COMPACT_PALETTE`, `CIRCLE_PALETTE`, `SWATCH_GROUPS`, `getSliderSwatches`, `computePopoverPosition` (supports `dir: "ltr" | "rtl"` for RTL `start`/`end` alignment).
- Interaction & browser helpers: `pointToSV`, `stepSVFromKey`, `pointToWheelHue`, `wheelHueThumbPosition`, `stepHueFromKey`, `stepChannelFromKey`, `isEyeDropperSupported`, `pickWithEyeDropper`, `pushRecentColor`.
- Types: `ColorFormat`, `ColorPickerLocale`, `ColorPickerDirection`, `ColorPickerLabels`, `ColorSnapshot`, `ColorPickerTheme`, `ContrastLevel`, `ContrastReport`, `Oklcha`.
