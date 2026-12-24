# @blueheart0/color-picker-react

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-react?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-react)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

shadcn/ui-style React color picker (peer: React 18 / 19). Supports OKLCH and `outputFormat` (`"hex" | "rgb" | "hsl" | "oklch"`), WCAG contrast (`getContrastRatio`/`getContrastReport`, `contrastAgainst`, `ContrastBadge`), EN/KO/JA/ZH/AR (auto-RTL) `locale`, `dir` and `labels` overrides, and `onChangeEnd` commit callbacks. Ships a self-contained `styles.css` that automatically bridges shadcn/ui CSS variables (`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`) — no Tailwind `@source` setup required.

Docs, live playground and Storybook: https://blueheart0.github.io/color-picker/

```sh
pnpm add @blueheart0/color-picker-react
```

```tsx
import "@blueheart0/color-picker-react/styles.css";
import { ColorPicker } from "@blueheart0/color-picker-react";

<ColorPicker
  value={color}
  onChange={setColor}
  enableAlpha
  theme="ocean"
  disabled={false}
  recentColors={recent}
  onRecentColorsChange={setRecent}
/>;
```

Exports **17 components**:

- **Presets (7)**: `ColorPicker`, `ChromeColorPicker` (`HEX ↔ RGB ↔ HSL ↔ OKLCH`), `WheelColorPicker`, `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`
- **Form & trigger (2)**: `ColorInput`, `ColorPickerPopover`
- **Primitives (8)**: `ColorArea`, `HueSlider`, `AlphaSlider`, `ColorWheel`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`, `ContrastBadge`

Also re-exports core helpers including `getContrastRatio`, `getContrastReport`, `describeColor`, `getLabels`, and `getLocaleDirection`.

MIT
