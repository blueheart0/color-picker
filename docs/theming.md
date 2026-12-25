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

- **Directional popover entry & exit**: `ColorPickerPopover` and `ColorInput` animate in from the edge touching their trigger (`cp-popover-in-bottom` / `cp-popover-in-top`) with `transform-origin` synced to `data-side`, and animate out with `data-closing="true"` (`cp-popover-out-bottom` / `cp-popover-out-top`, `140ms ease-in`) before unmounting. The trigger chevron rotates `180deg` when expanded.
- **Drag-aware tactile controls**: `.cp-sv-thumb` and `.cp-wheel-thumb` smoothly slide (`90ms`) on preset clicks and keyboard steps, while `data-dragging="true"` immediately disables `left`/`top` transitions during pointer drags for zero lag. All thumbs show a soft ring halo and subtle scale on hover/active/focus.
- **Micro-interactions**: Buttons, chips, swatches, active checkmarks, format switches (`HEX ↔ RGB ↔ HSL ↔ OKLCH`, `cp-format-in`), copy confirmation (`data-copied="true"`, `cp-check-pop`), and `ContrastBadge` color updates use subtle compositor-only `transform`/`opacity` and color transitions.
- **Reduced motion**: Spatial movement, rotation, and scaling are opt-in inside `@media (prefers-reduced-motion: no-preference)`. Users with `prefers-reduced-motion: reduce` still see color/background transitions and short opacity fades (`cp-fade-in` `100ms` / `cp-fade-out` `90ms`) on popovers.

## Accessibility & Media Queries

- **Forced Colors** (`@media (forced-colors: active)`): preserves color-bearing tracks and swatches with `forced-color-adjust: none`, and applies system `Highlight` / `Canvas` borders and focus rings.
- **Coarse pointer** (`@media (pointer: coarse)`): enforces ≥24px minimum target sizes for small swatch buttons (WCAG 2.5.8).
- **Screen-reader-only** (`.cp-sr-only`): utility class for visually hidden live announcements.

## RTL & BiDi Behavior

Passing `locale="ar"` automatically applies `dir="rtl"` on the component root (override with `dir="ltr"` or `dir="rtl"`). Under `[dir="rtl"]`, hue and alpha slider track gradients inherit `--cp-gradient-dir: to left` to match native RTL `<input type="range">` controls, while color codes (`#HEX`, `rgb(...)`, `hsl(...)`, `oklch(...)`), numeric channels, contrast ratios, and 2D SV/wheel coordinates remain BiDi-isolated in LTR.

## Public `[data-slot]` Selectors

`color-picker`, `chrome-color-picker`, `wheel-color-picker`, `compact-color-picker`, `circle-color-picker`, `swatches-color-picker`, `slider-color-picker`, `popover-trigger`, `popover-content`, `color-input`, `color-input-trigger`, `color-input-field`, `color-input-copy`, `color-input-clear`, `area`, `sv-thumb`, `color-wheel`, `wheel-ring`, `wheel-thumb`, `hue-slider`, `alpha-slider`, `hex-row`, `eyedropper`, `swatch`, `hex-input`, `format-bar`, `format-toggle`, `channels`, `channel-r`, `channel-g`, `channel-b`, `channel-h`, `channel-s`, `channel-l`, `channel-a`, `channel-oklch-l`, `channel-oklch-c`, `channel-oklch-h`, `recent`, `recent-swatch`, `swatch-grid`, `swatch-item`, `shade-swatch`, `strip-swatch`, `contrast-badge`.
