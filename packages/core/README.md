# @blueheart0/color-picker-core

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-core?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-core)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

Framework-agnostic color picker logic: HSV/RGB/HSL/HEX/OKLCH conversion, color parser (including `oklch(...)` and `transparent`), `toSafeCssColor` CSS sanitizer, `ColorController` (with `setOklch` and re-entrant subscriber guard), `stepSVFromKey`, `getContrastColor`, `getContrastRatio`/`getContrastReport`, `describeColor`/`getLabels`/`getLocaleDirection` (EN/KO/JA/ZH/AR + RTL), palettes, wheel helpers (`pointToWheelHue`, `wheelHueThumbPosition`, `stepHueFromKey`), `computePopoverPosition`, EyeDropper & recent-color helpers, and the shared self-contained `styles.css` (zero dependencies).

Docs, live playground and Storybook: https://blueheart0.github.io/color-picker/

```sh
pnpm add @blueheart0/color-picker-core
```

```ts
import "@blueheart0/color-picker-core/styles.css";
import {
  ColorController,
  describeColor,
  getContrastReport,
  getLabels,
  getLocaleDirection,
  stepSVFromKey,
} from "@blueheart0/color-picker-core";

const c = new ColorController("#336699");
c.subscribe((s) => console.log(s.hex, s.rgbString, s.hslString, s.oklchString, s.hsva));
c.setHue(200);
const next = stepSVFromKey("ArrowRight", c.snapshot.hsva, false);
getContrastReport("#336699", "#FFFFFF");
describeColor(c.snapshot.hsva, "ar");
getLabels("ar");
getLocaleDirection("ar"); // "rtl"
```

MIT
