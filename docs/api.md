# API Reference

[한국어](./api.ko.md)

## Picker Presets

All 6 presets + `ColorPickerPopover` + 6 composable primitives are exported symmetrically from `@blueheart0/color-picker-react`, `@blueheart0/color-picker-vue`, and `@blueheart0/color-picker-svelte`.

| Component             | Description                                                                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ColorPicker`         | Sketch-style editor: 2D SV area, Hue/Alpha sliders, EyeDropper, HEX + RGB/A% inputs, recent colors.                                                                      |
| `ChromeColorPicker`   | Compact inspector: full-bleed SV area, circle swatch + stacked Hue/Alpha sliders, `HEX ↔ RGB ↔ HSL` format toggle.                                                       |
| `CompactColorPicker`  | 24-color square palette grid + inline `#HEX` footer.                                                                                                                     |
| `CircleColorPicker`   | 14-color circular swatch grid with automatic WCAG contrast check marks.                                                                                                  |
| `SwatchesColorPicker` | 8 color families × 5 shade levels matrix (`groups` customizable).                                                                                                        |
| `SliderColorPicker`   | Ultra-slim Hue slider + 6 hue-derived tint/shade chips.                                                                                                                  |
| `ColorPickerPopover`  | Trigger button (`[■ #HEX]`) opening any preset (`variant`) or custom children/slot in a viewport-aware popover (`Escape` closes & restores focus, outside click closes). |

## Composable Primitives

- `ColorArea`: 2D saturation/value board with pointer capture & keyboard navigation (`Arrow*`, `Home`, `End`, `PageUp`, `PageDown`).
- `HueSlider`: single-element rainbow `<input type="range">` with solid thumb color preview.
- `AlphaSlider`: single-element checkerboard + gradient `<input type="range">`.
- `ColorSwatch`: checkerboard-backed preview swatch (square or `circle`).
- `SwatchGrid`: square/circle swatch grid with automatic contrast check marks.
- `ColorFormatInput`: `HEX` / `RGB(A)` / `HSL(A)` input bar with optional format switcher.

## Core Exports (`@blueheart0/color-picker-core`)

- `ColorController`: `setSV`, `setHue`, `setAlpha`, `setRgb`, `setHsl`, `setColor`, `subscribe`, `snapshot` (`hex`, `hexa`, `rgbString`, `hslString`, `hsva`, `rgba`, `hsla`).
- Conversion & parsing: `parseColor` (HEX/RGB/HSL), `hsvToRgb`, `rgbToHsv`, `hsvToHsl`, `hslToHsv`, `rgbaToHex`, `formatRgb`, `formatHsl`, `clamp`.
- Contrast & comparison: `getRelativeLuminance`, `getContrastColor`, `isSameColor`.
- Palettes & popover layout: `COMPACT_PALETTE`, `CIRCLE_PALETTE`, `SWATCH_GROUPS`, `getSliderSwatches`, `computePopoverPosition`.
- Interaction & browser helpers: `pointToSV`, `stepSVFromKey`, `isEyeDropperSupported`, `pickWithEyeDropper`, `pushRecentColor`.
