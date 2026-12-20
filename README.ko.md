# color-picker

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-core?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-core)
[![CI](https://github.com/blueheart0/color-picker/actions/workflows/ci.yml/badge.svg)](https://github.com/blueheart0/color-picker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

[English](./README.md) · [문서 & 플레이그라운드](https://blueheart0.github.io/color-picker/?lang=ko) · Storybook: [React](https://blueheart0.github.io/color-picker/storybook/react/) · [Vue](https://blueheart0.github.io/color-picker/storybook/vue/) · [Svelte](https://blueheart0.github.io/color-picker/storybook/svelte/)

프레임워크 무관한 단일 코어 위에 **React**, **Vue 3**, **Svelte** 얇은 래퍼를 올린 [shadcn/ui](https://ui.shadcn.com) 스타일 컬러 피커입니다.

| 패키지                                                 | 설명                                                                                                     |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| [`@blueheart0/color-picker-core`](./packages/core)     | HSV/RGB/HEX 변환, 색상 파서, `ColorController`, `stepSVFromKey`, EyeDropper·최근 색상 헬퍼 (의존성 없음) |
| [`@blueheart0/color-picker-react`](./packages/react)   | `<ColorPicker />` (peer: React 18 / 19)                                                                  |
| [`@blueheart0/color-picker-vue`](./packages/vue)       | `<ColorPicker v-model />` (peer: Vue ^3.4)                                                               |
| [`@blueheart0/color-picker-svelte`](./packages/svelte) | `<ColorPicker bind:value />` (peer: Svelte 4 / 5)                                                        |

## 피커 형태 및 조합형 프리미티브

3개 프레임워크 패키지 모두 6종 완성형 피커, 뷰포트 자동 플립 팝오버 트리거, 6종 조합형 프리미티브를 동일하게 제공합니다:

- **프리셋**: `ColorPicker`, `ChromeColorPicker` (`HEX ↔ RGB ↔ HSL`), `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`
- **트리거**: `ColorPickerPopover` (`variant` prop 또는 커스텀 슬롯, `Escape` 닫기·포커스 복원)
- **프리미티브**: `ColorArea`, `HueSlider`, `AlphaSlider`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`

## 빠른 시작

모든 패키지는 자체 완결형 `styles.css`를 포함하며 shadcn/ui CSS 변수(`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`)를 자동으로 이어받습니다. Tailwind `@source` 설정 없이도 바로 동작합니다.

```sh
pnpm add @blueheart0/color-picker-react   # 또는 -vue / -svelte
pnpm add @blueheart0/color-picker-core    # 로직 전용
```

```tsx
// React
import "@blueheart0/color-picker-react/styles.css";
import { ColorPicker } from "@blueheart0/color-picker-react";

<ColorPicker
  value={color}
  onChange={setColor}
  enableAlpha
  theme="ocean"
  recentColors={recent}
  onRecentColorsChange={setRecent}
/>;
```

## 문서

- [API 레퍼런스](./docs/api.ko.md) ([English](./docs/api.md))
- [테마 및 다크 모드](./docs/theming.ko.md) ([English](./docs/theming.md))
- [릴리스 가이드](./docs/releasing.ko.md) ([English](./docs/releasing.md))
- [변경 이력](./CHANGELOG.ko.md) ([English](./CHANGELOG.md))

## 개발

```sh
pnpm install
pnpm lint               # Biome (에러 0, 경고 0)
pnpm build              # 패키지 4종 + styles.css 빌드
pnpm typecheck          # 전체 타입체크
pnpm test:coverage      # Core + React + Vue + Svelte + axe-core
pnpm check:packages     # publint --strict + attw --profile esm-only
pnpm storybook          # React Storybook (:6006)
pnpm dev                # 인터랙티브 문서 & 플레이그라운드
```

## 라이선스

[MIT](./LICENSE)
