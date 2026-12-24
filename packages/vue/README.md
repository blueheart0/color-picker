# @blueheart0/color-picker-vue

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-vue?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-vue)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

shadcn/ui-style Vue 3 color picker (peer: Vue ^3.4). Supports OKLCH and `output-format` (`"hex" | "rgb" | "hsl" | "oklch"`), WCAG contrast (`getContrastRatio`/`getContrastReport`, `contrast-against`, `ContrastBadge`), EN/KO/JA/ZH/AR (auto-RTL) `locale`, `dir` and `labels` overrides, and `changeEnd` events. Ships a self-contained `styles.css` that automatically bridges shadcn/ui CSS variables (`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`) — no Tailwind `@source` setup required.

Docs, live playground and Storybook: https://blueheart0.github.io/color-picker/

```sh
pnpm add @blueheart0/color-picker-vue
```

```vue
<script setup lang="ts">
import "@blueheart0/color-picker-vue/styles.css";
import { ColorPicker } from "@blueheart0/color-picker-vue";
</script>

<ColorPicker v-model="color" enable-alpha theme="ocean" v-model:recent-colors="recent" />
```

Exports **17 components**:

- **Presets (7)**: `ColorPicker`, `ChromeColorPicker` (`HEX ↔ RGB ↔ HSL ↔ OKLCH`), `WheelColorPicker`, `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`
- **Form & trigger (2)**: `ColorInput`, `ColorPickerPopover`
- **Primitives (8)**: `ColorArea`, `HueSlider`, `AlphaSlider`, `ColorWheel`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`, `ContrastBadge`

Also re-exports core helpers including `getContrastRatio`, `getContrastReport`, `describeColor`, `getLabels`, and `getLocaleDirection`.

MIT
