# @blueheart0/color-picker-vue

shadcn-styled Vue 3 color picker (peer: vue ^3.4, Tailwind + shadcn CSS variables).

Docs, live Storybook and source: https://blueheart0.github.io/color-picker/

```sh
pnpm add @blueheart0/color-picker-vue
```

```vue
<script setup>
import { ColorPicker } from "@blueheart0/color-picker-vue";
</script>
<ColorPicker v-model="color" enable-alpha v-model:recent-colors="recent" />
```

MIT
