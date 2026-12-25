# 테마 및 다크 모드

[English](./theming.md)

어느 패키지에서든 자체 완결형 스타일시트를 한 번 import 하세요:

```ts
import "@blueheart0/color-picker-react/styles.css"; // 또는 -core / -vue / -svelte
```

## CSS 커스텀 프로퍼티

| 변수                   | 기본값 (라이트)                                 | shadcn 토큰 브리지     |
| ---------------------- | ----------------------------------------------- | ---------------------- |
| `--cp-width`           | `16rem`                                         | —                      |
| `--cp-radius`          | `0.5rem`                                        | `--radius`             |
| `--cp-bg`              | `oklch(1 0 0)`                                  | `--popover`            |
| `--cp-fg`              | `oklch(0.145 0 0)`                              | `--popover-foreground` |
| `--cp-input-bg`        | `oklch(1 0 0)`                                  | `--background`         |
| `--cp-input-fg`        | `oklch(0.145 0 0)`                              | `--foreground`         |
| `--cp-muted-fg`        | `oklch(0.556 0 0)`                              | `--muted-foreground`   |
| `--cp-accent`          | `oklch(0.97 0 0)`                               | `--accent`             |
| `--cp-border`          | `oklch(0.922 0 0)`                              | `--border`             |
| `--cp-input-border`    | `oklch(0.922 0 0)`                              | `--input`              |
| `--cp-ring`            | `oklch(0.708 0 0)`                              | `--ring`               |
| `--cp-checker-a`       | `oklch(0.84 0 0)`                               | —                      |
| `--cp-checker-b`       | `oklch(0.97 0 0)`                               | —                      |
| `--cp-gradient-dir`    | `to right` (`[dir="rtl"]` 하위에서는 `to left`) | —                      |
| `--cp-duration-fast`   | `120ms`                                         | —                      |
| `--cp-duration-normal` | `180ms`                                         | —                      |
| `--cp-ease-out`        | `cubic-bezier(0.16, 1, 0.3, 1)`                 | —                      |

`--cp-bg`, `--cp-fg`, `--cp-input-bg`, `--cp-input-fg`, `--cp-muted-fg`, `--cp-accent`, `--cp-border`, `--cp-input-border`, `--cp-ring`, `--cp-radius` 변수는 shadcn/ui 토큰이 있으면 자동으로 이어받고, 없으면 라이트/다크(`.dark`) 기본값으로 폴백합니다.

## 모션 및 동작 줄이기 (`prefers-reduced-motion`)

- **방향성 팝오버 등장**: `ColorPickerPopover`와 `ColorInput`은 트리거와 맞닿은 방향(`data-side`)을 `transform-origin`으로 삼아 `cp-popover-in-bottom` / `cp-popover-in-top` 애니메이션으로 열리며, 열림 상태에서 트리거 셰브론이 `180deg` 회전합니다.
- **촉각적 컨트롤 피드백**: `.cp-sv-thumb`, `.cp-wheel-thumb`, 레인지 슬라이더 썸은 `left`/`top` 전환 없이 즉시 드래그를 추종하면서도 hover/active/focus 시 은은한 링 헤일로와 스케일을 표시합니다. 버튼·스와치·체크 아이콘은 compositor 친화적인 `transform`/`opacity` 피드백을, `ContrastBadge`는 부드러운 색상 전환을 제공합니다.
- **동작 줄이기 존중**: 이동·회전·스케일 애니메이션은 모두 `@media (prefers-reduced-motion: no-preference)` 내부에 한정되어 있어, `prefers-reduced-motion: reduce` 환경에서는 공간 이동 없이 짧은 `100ms` 페이드(`cp-fade-in`)와 색상/배경 전환만 적용됩니다.

## RTL 및 양방향(BiDi) 동작

`locale="ar"`를 지정하면 컴포넌트 루트에 `dir="rtl"`이 자동 적용됩니다(`dir="ltr"` / `dir="rtl"`로 명시적 재정의 가능). `[dir="rtl"]` 하위에서는 Hue/Alpha 슬라이더 트랙 그라디언트가 `--cp-gradient-dir: to left`를 상속해 네이티브 RTL `<input type="range">` 방향과 일치하며, 색상 코드(`#HEX`, `rgb(...)`, `hsl(...)`, `oklch(...)`), 숫자 채널, 대비율, 2D 채도/명도 보드 및 색상환 좌표는 LTR로 BiDi 격리됩니다.

## 공개 `[data-slot]` 선택자

`color-picker`, `chrome-color-picker`, `wheel-color-picker`, `compact-color-picker`, `circle-color-picker`, `swatches-color-picker`, `slider-color-picker`, `popover-trigger`, `popover-content`, `color-input`, `color-input-trigger`, `color-input-field`, `color-input-copy`, `color-input-clear`, `area`, `sv-thumb`, `color-wheel`, `wheel-ring`, `wheel-thumb`, `hue-slider`, `alpha-slider`, `hex-row`, `eyedropper`, `swatch`, `hex-input`, `format-bar`, `format-toggle`, `channels`, `channel-r`, `channel-g`, `channel-b`, `channel-h`, `channel-s`, `channel-l`, `channel-a`, `channel-oklch-l`, `channel-oklch-c`, `channel-oklch-h`, `recent`, `recent-swatch`, `swatch-grid`, `swatch-item`, `shade-swatch`, `strip-swatch`, `contrast-badge`.
