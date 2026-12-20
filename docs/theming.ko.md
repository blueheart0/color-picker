# 테마 및 다크 모드

[English](./theming.md)

어느 패키지에서든 자체 완결형 스타일시트를 한 번 import 하세요:

```ts
import "@blueheart0/color-picker-react/styles.css"; // 또는 -core / -vue / -svelte
```

## CSS 커스텀 프로퍼티

`--cp-bg`, `--cp-fg`, `--cp-input-bg`, `--cp-input-fg`, `--cp-muted-fg`, `--cp-accent`, `--cp-border`, `--cp-input-border`, `--cp-ring`, `--cp-radius` 변수는 shadcn/ui 토큰이 있으면 자동으로 이어받고, 없으면 라이트/다크(`.dark`) 기본값으로 폴백합니다.

## 공개 `[data-slot]` 선택자

`color-picker`, `area`, `sv-thumb`, `hue-slider`, `alpha-wrap`, `alpha-slider`, `hex-row`, `eyedropper`, `swatch`, `hex-input`, `channels`, `channel-r`, `channel-g`, `channel-b`, `channel-a`, `recent`, `recent-swatch`.
