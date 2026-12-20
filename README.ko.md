# color-picker

[English](./README.md) · [문서 & 데모](https://blueheart0.github.io/color-picker/) · Storybook: [React](https://blueheart0.github.io/color-picker/storybook/react/) · [Vue](https://blueheart0.github.io/color-picker/storybook/vue/) · [Svelte](https://blueheart0.github.io/color-picker/storybook/svelte/)

[shadcn](https://ui.shadcn.com) 스타일의 컬러 피커입니다. 색상 로직은 프레임워크 무관한 코어에 있고,
React · Vue 3 · Svelte 래퍼는 그 위의 얇은 레이어입니다.

| 패키지                                                 | 설명                                                                                    |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| [`@blueheart0/color-picker-core`](./packages/core)     | HSV/RGB/HEX 변환, 색상 파서, `ColorController`, EyeDropper·최근 색상 헬퍼 (의존성 없음) |
| [`@blueheart0/color-picker-react`](./packages/react)   | `<ColorPicker />` (peer: react ≥ 18)                                                    |
| [`@blueheart0/color-picker-vue`](./packages/vue)       | `<ColorPicker v-model />` (peer: vue ^3.4)                                              |
| [`@blueheart0/color-picker-svelte`](./packages/svelte) | `<ColorPicker bind:value />` (peer: svelte 4/5)                                         |

기능: 채도/명도 영역(포인터·방향키), Hue 슬라이더, Alpha(옵션), HEX/RGB 입력, EyeDropper(Chromium), 최근 색상.

## 사용

스타일은 Tailwind와 shadcn CSS 변수(`bg-popover`, `border-input`, `text-muted-foreground` …)를 전제로 합니다.
Tailwind가 패키지를 스캔하도록 설정하고, 슬라이더 스타일을 한 번 import 하세요.

```ts
import "@blueheart0/color-picker-core/styles.css";
```

```tsx
// React
<ColorPicker value={color} onChange={setColor} enableAlpha recentColors={recent} onRecentColorsChange={setRecent} />;
```

```vue
<!-- Vue -->
<ColorPicker v-model="color" enable-alpha v-model:recent-colors="recent" />
```

```svelte
<!-- Svelte -->
<ColorPicker bind:value={color} enableAlpha bind:recentColors={recent} />
```

## 개발

```sh
pnpm install
pnpm test && pnpm lint && pnpm typecheck
pnpm build
pnpm storybook      # React Storybook (:6006)
pnpm dev            # 랜딩 페이지
pnpm check:packages # 패킹된 tarball에 publint 실행
```

릴리스 절차는 [docs/releasing.md](./docs/releasing.md)를 보세요.

## 라이선스

[MIT](./LICENSE)
