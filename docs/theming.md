# Theming & Dark Mode

[한국어](./theming.ko.md)

Import the self-contained stylesheet once from any package:

```ts
import "@blueheart0/color-picker-react/styles.css"; // or -core / -vue / -svelte
```

## CSS Custom Properties

| Variable               | Default (Light)                            | Bridges shadcn token   |
| ---------------------- | ------------------------------------------ | ---------------------- |
| `--cp-width`           | `16rem`                                    | —                      |
| `--cp-radius`          | `0.5rem`                                   | `--radius`             |
| `--cp-bg`              | `oklch(1 0 0)`                             | `--popover`            |
| `--cp-fg`              | `oklch(0.145 0 0)`                         | `--popover-foreground` |
| `--cp-input-bg`        | `oklch(1 0 0)`                             | `--background`         |
| `--cp-input-fg`        | `oklch(0.145 0 0)`                         | `--foreground`         |
| `--cp-muted-fg`        | `oklch(0.556 0 0)`                         | `--muted-foreground`   |
| `--cp-accent`          | `oklch(0.97 0 0)`                          | `--accent`             |
| `--cp-border`          | `oklch(0.922 0 0)`                         | `--border`             |
| `--cp-input-border`    | `oklch(0.922 0 0)`                         | `--input`              |
| `--cp-ring`            | `oklch(0.708 0 0)`                         | `--ring`               |
| `--cp-checker-a`       | `oklch(0.84 0 0)`                          | —                      |
| `--cp-checker-b`       | `oklch(0.97 0 0)`                          | —                      |
| `--cp-gradient-dir`    | `to right` (`to left` under `[dir="rtl"]`) | —                      |
| `--cp-duration-fast`   | `120ms`                                    | —                      |
| `--cp-duration-normal` | `180ms`                                    | —                      |
| `--cp-ease-out`        | `cubic-bezier(0.16, 1, 0.3, 1)`            | —                      |

## Motion & Reduced Motion

- **Directional popover entry**: `ColorPickerPopover` and `ColorInput` animate in from the edge touching their trigger (`cp-popover-in-bottom` / `cp-popover-in-top`) with `transform-origin` synced to `data-side`, while the trigger chevron rotates `180deg` when expanded.
- **Tactile controls**: `.cp-sv-thumb`, `.cp-wheel-thumb`, and range slider thumbs scale subtly with a soft ring halo on hover/active/focus without transitioning `left`/`top`, keeping drag tracking instant. Buttons, chips, swatches, and active checkmarks use subtle compositor-only `transform`/`opacity` feedback, and `ContrastBadge` smoothly transitions colors.
- **Reduced motion**: Spatial movement, rotation, and scaling are opt-in inside `@media (prefers-reduced-motion: no-preference)`. Users with `prefers-reduced-motion: reduce` still see instant color/background transitions and a short `100ms` fade (`cp-fade-in`) when popovers open.

## RTL & BiDi Behavior

Passing `locale="ar"` automatically applies `dir="rtl"` on the component root (override with `dir="ltr"` or `dir="rtl"`). Under `[dir="rtl"]`, hue and alpha slider track gradients inherit `--cp-gradient-dir: to left` to match native RTL `<input type="range">` controls, while color codes (`#HEX`, `rgb(...)`, `hsl(...)`, `oklch(...)`), numeric channels, contrast ratios, and 2D SV/wheel coordinates remain BiDi-isolated in LTR.

## Public `[data-slot]` Selectors

`color-picker`, `chrome-color-picker`, `wheel-color-picker`, `compact-color-picker`, `circle-color-picker`, `swatches-color-picker`, `slider-color-picker`, `popover-trigger`, `popover-content`, `color-input`, `color-input-trigger`, `color-input-field`, `color-input-copy`, `color-input-clear`, `area`, `sv-thumb`, `color-wheel`, `wheel-ring`, `wheel-thumb`, `hue-slider`, `alpha-slider`, `hex-row`, `eyedropper`, `swatch`, `hex-input`, `format-bar`, `format-toggle`, `channels`, `channel-r`, `channel-g`, `channel-b`, `channel-h`, `channel-s`, `channel-l`, `channel-a`, `channel-oklch-l`, `channel-oklch-c`, `channel-oklch-h`, `recent`, `recent-swatch`, `swatch-grid`, `swatch-item`, `shade-swatch`, `strip-swatch`, `contrast-badge`.
