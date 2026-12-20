# color-picker

[한국어](./README.ko.md) · [Docs & demo](https://blueheart0.github.io/color-picker/) · Storybook: [React](https://blueheart0.github.io/color-picker/storybook/react/) · [Vue](https://blueheart0.github.io/color-picker/storybook/vue/) · [Svelte](https://blueheart0.github.io/color-picker/storybook/svelte/)

A [shadcn](https://ui.shadcn.com)-style color picker. The color logic lives in a framework-agnostic core;
React, Vue 3 and Svelte wrappers are thin layers on top of it.

| Package                                                | Description                                                                                                    |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| [`@blueheart0/color-picker-core`](./packages/core)     | HSV/RGB/HEX conversion, color parser, `ColorController`, EyeDropper and recent-color helpers (no dependencies) |
| [`@blueheart0/color-picker-react`](./packages/react)   | `<ColorPicker />` (peer: react ≥ 18)                                                                           |
| [`@blueheart0/color-picker-vue`](./packages/vue)       | `<ColorPicker v-model />` (peer: vue ^3.4)                                                                     |
| [`@blueheart0/color-picker-svelte`](./packages/svelte) | `<ColorPicker bind:value />` (peer: svelte 4/5)                                                                |

Features: saturation/brightness area (pointer and arrow keys), hue slider, optional alpha, HEX/RGB inputs,
EyeDropper (Chromium), recent colors.

## Usage

Styling assumes Tailwind and shadcn's CSS variables (`bg-popover`, `border-input`, `text-muted-foreground`, …).
Make Tailwind scan the package, and import the range-slider styles once:

```ts
import "@blueheart0/color-picker-core/styles.css";
```

```tsx
// React
import { ColorPicker } from "@blueheart0/color-picker-react";
<ColorPicker value={color} onChange={setColor} enableAlpha recentColors={recent} onRecentColorsChange={setRecent} />;
```

```vue
<!-- Vue -->
<ColorPicker v-model="color" enable-alpha v-model:recent-colors="recent" />
```

```svelte
<!-- Svelte -->
<ColorPicker bind:value={color} enableAlpha bind:recentColors={recent} />
```

Core only:

```ts
import { ColorController } from "@blueheart0/color-picker-core";

const c = new ColorController("#336699");
c.subscribe((s) => console.log(s.hex, s.rgba, s.hsva));
c.setHue(200);
```

## Development

```sh
pnpm install
pnpm test               # core unit tests
pnpm lint && pnpm typecheck
pnpm build              # packages
pnpm storybook          # React Storybook on :6006 (vue: pnpm --filter storybook-vue storybook)
pnpm dev                # landing page
pnpm check:packages     # publint on the packed tarballs
```

Releases: see [docs/releasing.md](./docs/releasing.md).

## License

[MIT](./LICENSE)
