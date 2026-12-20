# @blueheart0/color-picker-react

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-react?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-react)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

shadcn/ui-style React color picker (peer: React 18 / 19). Ships a self-contained `styles.css` that automatically bridges shadcn/ui CSS variables (`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`) — no Tailwind `@source` setup required.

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

Exports 6 presets (`ColorPicker`, `ChromeColorPicker`, `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`), `ColorPickerPopover`, and 6 composable primitives (`ColorArea`, `HueSlider`, `AlphaSlider`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`).

MIT
