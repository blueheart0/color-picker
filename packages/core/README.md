# @blueheart0/color-picker-core

Framework-agnostic color picker logic: HSV/RGB/HEX conversion, color parser, `ColorController`, EyeDropper and recent-color helpers. No dependencies.

Docs, live Storybook and source: https://blueheart0.github.io/color-picker/

```sh
pnpm add @blueheart0/color-picker-core
```

```ts
import { ColorController } from "@blueheart0/color-picker-core";

const c = new ColorController("#336699");
c.subscribe((s) => console.log(s.hex, s.rgba, s.hsva));
c.setHue(200);
```

MIT
