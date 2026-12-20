# 테마 및 다크 모드

[English](./theming.md)

어느 패키지에서든 자체 완결형 스타일시트를 한 번 import 하세요:

```ts
import "@blueheart0/color-picker-react/styles.css"; // 또는 -core / -vue / -svelte
```

## CSS 커스텀 프로퍼티

| 변수                | 기본값 (라이트)    | shadcn 토큰 브리지     |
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

`--cp-bg`, `--cp-fg`, `--cp-input-bg`, `--cp-input-fg`, `--cp-muted-fg`, `--cp-accent`, `--cp-border`, `--cp-input-border`, `--cp-ring`, `--cp-radius` 변수는 shadcn/ui 토큰이 있으면 자동으로 이어받고, 없으면 라이트/다크(`.dark`) 기본값으로 폴백합니다.

## 공개 `[data-slot]` 선택자

`color-picker`, `area`, `sv-thumb`, `hue-slider`, `alpha-slider`, `hex-row`, `eyedropper`, `swatch`, `hex-input`, `channels`, `channel-r`, `channel-g`, `channel-b`, `channel-a`, `recent`, `recent-swatch`, `wheel-color-picker`, `color-wheel`, `wheel-ring`, `wheel-thumb`, `color-input`, `color-input-trigger`, `color-input-field`, `color-input-copy`, `color-input-clear`, `contrast-badge`, `format-bar`, `format-toggle`.
