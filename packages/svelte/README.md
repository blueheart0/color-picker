# @blueheart0/color-picker-svelte

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-svelte?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-svelte)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

shadcn/ui-style Svelte color picker (peer: Svelte 4 / 5). Supports OKLCH and `outputFormat` (`"hex" | "rgb" | "hsl" | "oklch"`), WCAG contrast (`getContrastRatio`/`getContrastReport`, `contrastAgainst`, `ContrastBadge`), EN/KO/JA/ZH/AR (auto-RTL) `locale`, `dir` and `labels` overrides, and `onChangeEnd`/`changeEnd` commit callbacks. Ships a self-contained `styles.css` that automatically bridges shadcn/ui CSS variables (`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`) — no Tailwind `@source` setup required.

Docs, live playground and Storybook: https://blueheart0.github.io/color-picker/

```sh
pnpm add @blueheart0/color-picker-svelte
```

```svelte
<script lang="ts">
  import "@blueheart0/color-picker-svelte/styles.css";
  import { ColorPicker } from "@blueheart0/color-picker-svelte";
</script>

<ColorPicker bind:value={color} enableAlpha theme="ocean" bind:recentColors={recent} />
```

Exports **17 components**:

- **Presets (7)**: `ColorPicker`, `ChromeColorPicker` (`HEX ↔ RGB ↔ HSL ↔ OKLCH`), `WheelColorPicker`, `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`
- **Form & trigger (2)**: `ColorInput`, `ColorPickerPopover`
- **Primitives (8)**: `ColorArea`, `HueSlider`, `AlphaSlider`, `ColorWheel`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`, `ContrastBadge`

Also re-exports core helpers including `getContrastRatio`, `getContrastReport`, `describeColor`, `getLabels`, and `getLocaleDirection`.

MIT
