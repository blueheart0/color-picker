# color-picker

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-core?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-core)
[![CI](https://github.com/blueheart0/color-picker/actions/workflows/ci.yml/badge.svg)](https://github.com/blueheart0/color-picker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

[한국어](./README.ko.md) · [Docs & Playground](https://blueheart0.github.io/color-picker/) · Storybook: [React](https://blueheart0.github.io/color-picker/storybook/react/) · [Vue](https://blueheart0.github.io/color-picker/storybook/vue/) · [Svelte](https://blueheart0.github.io/color-picker/storybook/svelte/)

A [shadcn/ui](https://ui.shadcn.com)-style color picker built on a single framework-agnostic core, with thin wrappers for **React**, **Vue 3**, and **Svelte**.

| Package                                                | Description                                                                                                                                                                |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`@blueheart0/color-picker-core`](./packages/core)     | HSV/RGB/HSL/HEX/OKLCH conversion, color parser, `ColorController`, keyboard helpers, WCAG contrast, EN/KO/JA/ZH/AR (RTL) labels, palettes & EyeDropper helpers (zero deps) |
| [`@blueheart0/color-picker-react`](./packages/react)   | 17 shadcn/ui-style components for React (peer: React 18 / 19)                                                                                                              |
| [`@blueheart0/color-picker-vue`](./packages/vue)       | 17 shadcn/ui-style components for Vue 3 (peer: Vue ^3.4)                                                                                                                   |
| [`@blueheart0/color-picker-svelte`](./packages/svelte) | 17 shadcn/ui-style components for Svelte (peer: Svelte 4 / 5)                                                                                                              |

## Components

Each framework package symmetrically exports **17 components**:

- **Presets (7)**: `ColorPicker`, `ChromeColorPicker` (`HEX ↔ RGB ↔ HSL ↔ OKLCH`), `WheelColorPicker` (hue wheel + 2D SV area), `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`
- **Form & trigger (2)**: `ColorInput` (form-ready input with `variant="chrome"` default, `name`, `copyable`, `clearable`, `allowEmpty`, SSR-safe IDs), `ColorPickerPopover` (`variant` prop or custom children/slot, focus moves into the first control on open, closes on `focusout`, `Escape` closes & restores focus)
- **Primitives (8)**: `ColorArea`, `HueSlider`, `AlphaSlider`, `ColorWheel`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`, `ContrastBadge`

Highlights include native **OKLCH** support (`outputFormat="oklch"`), `onChangeEnd` commit callbacks with a full `ColorSnapshot`, sanitized CSS color rendering (`toSafeCssColor`), real-time **WCAG contrast** (`contrastAgainst`, `ContrastBadge`, `getContrastRatio`/`getContrastReport`), and built-in **EN/KO/JA/ZH/AR `locale`** (with automatic **RTL** support & `dir` override) and `labels` overrides. Accessibility includes unit-formatted `aria-valuetext` (`°`, `%`) on Hue/Alpha/Wheel sliders, polite `aria-live` copy confirmation in `ColorInput`, `role="group"` labels on contrast/recent/swatch groups, Windows Forced Colors (`forced-colors: active`) support, and `pointer: coarse` ≥24px touch targets.

## Quick start

Install the React components through the [shadcn CLI](https://ui.shadcn.com/docs/cli):

```sh
npx shadcn@latest add https://blueheart0.github.io/color-picker/r/color-picker.json
```

Or install a package directly. Every package ships a self-contained `styles.css` that automatically bridges shadcn/ui CSS variables (`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`) and works standalone with no Tailwind `@source` setup.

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
pnpm test:bdd           # vitest-cucumber BDD specs (packages/core)
pnpm test:mutation      # Stryker mutation tests (unit)
pnpm test:mutation:bdd  # Stryker mutation tests (BDD)
pnpm test:browser       # Playwright real-browser checks
pnpm build:registry     # Generate shadcn CLI registry (apps/site/public/r/*.json)
pnpm check:packages     # publint --strict + attw --profile esm-only
pnpm storybook          # React Storybook on :6006 (vue: storybook-vue, svelte: storybook-svelte)
pnpm dev                # Interactive docs & playground site
```

## License

[MIT](./LICENSE)
