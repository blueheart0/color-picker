# @blueheart0/color-picker-svelte

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-svelte?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-svelte)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

shadcn/ui-style Svelte color picker (peer: Svelte 4 / 5). Ships a self-contained `styles.css` that automatically bridges shadcn/ui CSS variables (`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`) — no Tailwind `@source` setup required.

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

Exports 6 presets (`ColorPicker`, `ChromeColorPicker`, `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`), `ColorPickerPopover`, and 6 composable primitives (`ColorArea`, `HueSlider`, `AlphaSlider`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`).

MIT
