# color-picker

shadcn 스타일(Tailwind 토큰 기반)의 컬러 피커. 색상 로직은 프레임워크 무관한 코어에 있고, React / Vue 3 / Svelte 래퍼가 얇게 얹혀 있습니다.

| 패키지 | 설명 |
|---|---|
| `@color-picker/core` | HSV/RGB/HEX 변환, 파서, `ColorController`, EyeDropper, 최근 색상 헬퍼 (의존성 없음) |
| `@color-picker/react` | `<ColorPicker />` (peer: react ≥ 18) |
| `@color-picker/vue` | `<ColorPicker v-model />` (peer: vue ^3.4) |
| `@color-picker/svelte` | `<ColorPicker bind:value />` (peer: svelte 4/5) |

기능: 채도/명도 영역(드래그·키보드), Hue 슬라이더, Alpha(옵션), HEX/RGB 입력, EyeDropper(Chromium), 최근 색상.

## 사용

스타일은 shadcn의 CSS 변수(`bg-popover`, `border-input`, `text-muted-foreground` …)와 Tailwind를 전제로 합니다.
Tailwind `content`에 패키지 경로를 추가하세요.

```tsx
// React
import { ColorPicker } from '@color-picker/react';
<ColorPicker value={color} onChange={setColor} enableAlpha recentColors={recent} onRecentColorsChange={setRecent} />
```

```vue
<!-- Vue -->
<ColorPicker v-model="color" enable-alpha v-model:recent-colors="recent" />
```

```svelte
<!-- Svelte -->
<ColorPicker bind:value={color} enableAlpha bind:recentColors={recent} on:change={(e) => console.log(e.detail)} />
```

코어만 쓰기:

```ts
import { ColorController } from '@color-picker/core';
const c = new ColorController('#336699');
c.subscribe((s) => console.log(s.hex, s.rgba, s.hsva));
c.setHue(200);
```

## 개발

```sh
pnpm install
pnpm test        # core 단위 테스트
pnpm typecheck
pnpm build
```

## License

MIT
