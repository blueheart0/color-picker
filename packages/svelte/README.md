# @blueheart0/color-picker-svelte

shadcn-styled Svelte color picker (peer: svelte 4/5, Tailwind + shadcn CSS variables).

Docs, live Storybook and source: https://blueheart0.github.io/color-picker/

```sh
pnpm add @blueheart0/color-picker-svelte
```

```svelte
<script>
  import { ColorPicker } from "@blueheart0/color-picker-svelte";
</script>
<ColorPicker bind:value={color} enableAlpha bind:recentColors={recent} />
```

MIT
