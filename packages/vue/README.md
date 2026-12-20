# @blueheart0/color-picker-vue

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-vue?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-vue)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

shadcn/ui-style Vue 3 color picker (peer: Vue ^3.4). Ships a self-contained `styles.css` that automatically bridges shadcn/ui CSS variables (`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`) — no Tailwind `@source` setup required.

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

Exports 6 presets (`ColorPicker`, `ChromeColorPicker`, `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`), `ColorPickerPopover`, and 6 composable primitives (`ColorArea`, `HueSlider`, `AlphaSlider`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`).

MIT
