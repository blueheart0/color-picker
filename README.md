# color-picker

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-core?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-core)
[![CI](https://github.com/blueheart0/color-picker/actions/workflows/ci.yml/badge.svg)](https://github.com/blueheart0/color-picker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

[한국어](./README.ko.md) · [Docs & Playground](https://blueheart0.github.io/color-picker/) · Storybook: [React](https://blueheart0.github.io/color-picker/storybook/react/) · [Vue](https://blueheart0.github.io/color-picker/storybook/vue/) · [Svelte](https://blueheart0.github.io/color-picker/storybook/svelte/)

A [shadcn/ui](https://ui.shadcn.com)-style color picker built on a single framework-agnostic core, with thin wrappers for **React**, **Vue 3**, and **Svelte**.

| Package                                                | Description                                                                                                             |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| [`@blueheart0/color-picker-core`](./packages/core)     | HSV/RGB/HEX conversion, color parser, `ColorController`, `stepSVFromKey`, EyeDropper & recent-color helpers (zero deps) |
| [`@blueheart0/color-picker-react`](./packages/react)   | `<ColorPicker />` (peer: React 18 / 19)                                                                                 |
| [`@blueheart0/color-picker-vue`](./packages/vue)       | `<ColorPicker v-model />` (peer: Vue ^3.4)                                                                              |
| [`@blueheart0/color-picker-svelte`](./packages/svelte) | `<ColorPicker bind:value />` (peer: Svelte 4 / 5)                                                                       |

## Picker layouts & primitives

Each framework package exports 6 ready-made pickers, a viewport-aware popover trigger, and 6 composable primitives:

- **Presets**: `ColorPicker`, `ChromeColorPicker` (`HEX ↔ RGB ↔ HSL`), `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`
- **Trigger**: `ColorPickerPopover` (`variant` prop or custom children/slot, `Escape` closes & restores focus)
- **Primitives**: `ColorArea`, `HueSlider`, `AlphaSlider`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`

## Quick start

Every package ships a self-contained `styles.css` that automatically bridges shadcn/ui CSS variables (`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`) and works standalone with no Tailwind `@source` setup.

```sh
pnpm add @blueheart0/color-picker-react   # or -vue / -svelte
pnpm add @blueheart0/color-picker-core    # logic only
```

```tsx
// React
import "@blueheart0/color-picker-react/styles.css";
import { ColorPicker } from "@blueheart0/color-picker-react";

<ColorPicker
  value={color}
  onChange={setColor}
  enableAlpha
  theme="ocean"
  recentColors={recent}
  onRecentColorsChange={setRecent}
/>;
```

```vue
<!-- Vue 3 -->
<script setup lang="ts">
import "@blueheart0/color-picker-vue/styles.css";
import { ColorPicker } from "@blueheart0/color-picker-vue";
</script>

<ColorPicker v-model="color" enable-alpha theme="ocean" v-model:recent-colors="recent" />
```

```svelte
<!-- Svelte -->
<script lang="ts">
  import "@blueheart0/color-picker-svelte/styles.css";
  import { ColorPicker } from "@blueheart0/color-picker-svelte";
</script>

<ColorPicker bind:value={color} enableAlpha theme="ocean" bind:recentColors={recent} />
```

## Documentation

- [API reference](./docs/api.md) ([한국어](./docs/api.ko.md))
- [Theming & dark mode](./docs/theming.md) ([한국어](./docs/theming.ko.md))
- [Releasing](./docs/releasing.md) ([한국어](./docs/releasing.ko.md))
- [Changelog](./CHANGELOG.md) ([한국어](./CHANGELOG.ko.md))

## Development

```sh
pnpm install
pnpm lint               # Biome (0 errors, 0 warnings)
pnpm build              # Build all 4 packages + styles.css
pnpm typecheck          # Type-check packages & apps
pnpm test:coverage      # Core + React + Vue + Svelte + axe-core
pnpm check:packages     # publint --strict + attw --profile esm-only
pnpm storybook          # React Storybook on :6006 (vue: storybook-vue, svelte: storybook-svelte)
pnpm dev                # Interactive docs & playground site
```

## License

[MIT](./LICENSE)
