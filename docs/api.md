# API Reference

[한국어](./api.ko.md)

## Component Props

| Prop (React / Svelte / Vue)      | Type                                                     | Default     | Description                                                                                   |
| -------------------------------- | -------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------- |
| `value` / `value` / `modelValue` | `string`                                                 | `"#FF0000"` | Controlled color string (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`).         |
| `defaultValue`                   | `string`                                                 | `"#FF0000"` | Initial color when uncontrolled (React / Vue).                                                |
| `enableAlpha`                    | `boolean`                                                | `false`     | Shows the alpha slider and `A%` numeric input (`0`–`100`), emitting `#RRGGBBAA` when `a < 1`. |
| `disabled`                       | `boolean`                                                | `false`     | Disables all controls and pointer drag.                                                       |
| `theme`                          | `"neutral" \| "ocean" \| "emerald" \| "amber" \| "rose"` | `"neutral"` | Built-in border and focus-ring preset.                                                        |
| `recentColors`                   | `string[]`                                               | `[]`        | Recent swatches rendered below the channel inputs.                                            |
| `className` / `class`            | `string`                                                 | —           | Additional class name merged onto `.cp-root`.                                                 |

### Events / Callbacks

- **React**: `onChange(hex: string)`, `onRecentColorsChange(colors: string[])`
- **Vue**: `@update:modelValue`, `@update:recentColors`, `@change`
- **Svelte**: `bind:value`, `bind:recentColors`, `on:change` (`CustomEvent<string>`)

## Keyboard Support (SV Area)

- `ArrowLeft` / `ArrowRight`: saturation ±1% (`±10%` with `Shift`)
- `ArrowUp` / `ArrowDown`: value/brightness ±1% (`±10%` with `Shift`)
- `Home` / `End`: saturation `0%` / `100%`
- `PageUp` / `PageDown`: value/brightness ±10%

## Core Exports (`@blueheart0/color-picker-core`)

- `ColorController`: stateful observable controller (`setSV`, `setHue`, `setAlpha`, `setRgb`, `setColor`, `subscribe`, `snapshot`).
- `hsvToRgb`, `rgbToHsv`, `rgbaToHex`, `parseColor`, `formatRgb`, `clamp`
- `pointToSV`, `stepSVFromKey`
- `isEyeDropperSupported`, `pickWithEyeDropper`, `pushRecentColor`
