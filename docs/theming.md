# Theming & Dark Mode

[한국어](./theming.ko.md)

Import the self-contained stylesheet once from any package:

```ts
import "@blueheart0/color-picker-react/styles.css"; // or -core / -vue / -svelte
```

## CSS Custom Properties

| Variable            | Default (Light)    | Bridges shadcn token   |
| ------------------- | ------------------ | ---------------------- |
| `--cp-width`        | `16rem`            | —                      |
| `--cp-radius`       | `0.5rem`           | `--radius`             |
| `--cp-bg`           | `oklch(1 0 0)`     | `--popover`            |
| `--cp-fg`           | `oklch(0.145 0 0)` | `--popover-foreground` |
| `--cp-input-bg`     | `oklch(1 0 0)`     | `--background`         |
| `--cp-input-fg`     | `oklch(0.145 0 0)` | `--foreground`         |
| `--cp-muted-fg`     | `oklch(0.556 0 0)` | `--muted-foreground`   |
| `--cp-accent`       | `oklch(0.97 0 0)`  | `--accent`             |
| `--cp-border`       | `oklch(0.922 0 0)` | `--border`             |
| `--cp-input-border` | `oklch(0.922 0 0)` | `--input`              |
| `--cp-ring`         | `oklch(0.708 0 0)` | `--ring`               |
| `--cp-checker-a`    | `oklch(0.84 0 0)`  | —                      |
| `--cp-checker-b`    | `oklch(0.97 0 0)`  | —                      |

## Public `[data-slot]` Selectors

`color-picker`, `area`, `sv-thumb`, `hue-slider`, `alpha-slider`, `hex-row`, `eyedropper`, `swatch`, `hex-input`, `channels`, `channel-r`, `channel-g`, `channel-b`, `channel-a`, `recent`, `recent-swatch`, `wheel-color-picker`, `color-wheel`, `wheel-ring`, `wheel-thumb`, `color-input`, `color-input-trigger`, `color-input-field`, `color-input-copy`, `color-input-clear`, `contrast-badge`, `format-bar`, `format-toggle`.
