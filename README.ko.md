# color-picker

[![npm](https://img.shields.io/npm/v/@blueheart0/color-picker-core?label=npm)](https://www.npmjs.com/package/@blueheart0/color-picker-core)
[![CI](https://github.com/blueheart0/color-picker/actions/workflows/ci.yml/badge.svg)](https://github.com/blueheart0/color-picker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

[English](./README.md) · [문서 & 플레이그라운드](https://blueheart0.github.io/color-picker/?lang=ko) · Storybook: [React](https://blueheart0.github.io/color-picker/storybook/react/) · [Vue](https://blueheart0.github.io/color-picker/storybook/vue/) · [Svelte](https://blueheart0.github.io/color-picker/storybook/svelte/)

프레임워크 무관한 단일 코어 위에 **React**, **Vue 3**, **Svelte** 얇은 래퍼를 올린 [shadcn/ui](https://ui.shadcn.com) 스타일 컬러 피커입니다.

| 패키지                                                 | 설명                                                                                                                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`@blueheart0/color-picker-core`](./packages/core)     | HSV/RGB/HSL/HEX/OKLCH 변환, 색상 파서, `ColorController`, 키보드 헬퍼, WCAG 대비, EN/KO/JA/ZH/AR(RTL) 라벨, 팔레트·EyeDropper 헬퍼 (의존성 없음) |
| [`@blueheart0/color-picker-react`](./packages/react)   | React용 shadcn/ui 스타일 17종 컴포넌트 (peer: React 18 / 19)                                                                                     |
| [`@blueheart0/color-picker-vue`](./packages/vue)       | Vue 3용 shadcn/ui 스타일 17종 컴포넌트 (peer: Vue ^3.4)                                                                                          |
| [`@blueheart0/color-picker-svelte`](./packages/svelte) | Svelte용 shadcn/ui 스타일 17종 컴포넌트 (peer: Svelte 4 / 5)                                                                                     |

## 컴포넌트

3개 프레임워크 패키지 모두 **17종 컴포넌트**를 동일하게 제공합니다:

- **프리셋 (7종)**: `ColorPicker`, `ChromeColorPicker` (`HEX ↔ RGB ↔ HSL ↔ OKLCH`), `WheelColorPicker` (Hue 휠 + 2D SV 영역), `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`
- **폼·트리거 (2종)**: `ColorInput` (기본 `variant="chrome"`, 폼 제출용 `name`, `copyable`, `clearable`, `allowEmpty`, SSR 안전 ID), `ColorPickerPopover` (`variant` prop 또는 커스텀 슬롯, 열릴 때 첫 컨트롤로 포커스 이동, 외부 `focusout` 닫기, `Escape` 닫기·포커스 복원)
- **프리미티브 (8종)**: `ColorArea`, `HueSlider`, `AlphaSlider`, `ColorWheel`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`, `ContrastBadge`

네이티브 **OKLCH** 지원(`outputFormat="oklch"`), 전체 `ColorSnapshot`을 전달하는 `onChangeEnd` 콜백, 안전한 CSS 색상 정규화(`toSafeCssColor`), 실시간 **WCAG 대비** (`contrastAgainst`, `ContrastBadge`, `getContrastRatio`/`getContrastReport`), 내장 **EN/KO/JA/ZH/AR `locale`** (아랍어 자동 **RTL** 및 `dir` 지원)과 `labels` 오버라이드를 제공합니다. 접근성으로는 Hue/Alpha/Wheel 슬라이더의 단위 형식 `aria-valuetext`(`°`, `%`), `ColorInput`의 `aria-live="polite"` 복사 확인, 대비·최근 색상·스와치 그룹의 `role="group"` 라벨, Windows 강제 색상 모드(`forced-colors: active`) 지원, `pointer: coarse` ≥24px 터치 타깃을 갖췄습니다.

## 빠른 시작

[shadcn CLI](https://ui.shadcn.com/docs/cli)로 React 컴포넌트를 설치할 수 있습니다:

```sh
npx shadcn@latest add https://blueheart0.github.io/color-picker/r/color-picker.json
```

또는 패키지를 직접 설치하세요. 모든 패키지는 자체 완결형 `styles.css`를 포함하며 shadcn/ui CSS 변수(`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`)를 자동으로 이어받습니다. Tailwind `@source` 설정 없이도 바로 동작합니다.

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
  locale="ko"
  recentColors={recent}
  onRecentColorsChange={setRecent}
/>;
```

```vue
<!-- Vue 3 -->
<script setup lang="ts">
import "@blueheart0/color-picker-vue/styles.css";
import { ColorPicker } from "@blueheart0/color-picker-vue";
</script>

<ColorPicker v-model="color" enable-alpha theme="ocean" locale="ko" v-model:recent-colors="recent" />
```

```svelte
<!-- Svelte -->
<script lang="ts">
  import "@blueheart0/color-picker-svelte/styles.css";
  import { ColorPicker } from "@blueheart0/color-picker-svelte";
</script>

<ColorPicker bind:value={color} enableAlpha theme="ocean" locale="ko" bind:recentColors={recent} />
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
pnpm test:bdd           # vitest-cucumber BDD 명세 (packages/core)
pnpm test:mutation      # Stryker 뮤테이션 테스트 (유닛)
pnpm test:mutation:bdd  # Stryker 뮤테이션 테스트 (BDD)
pnpm test:browser       # Playwright 실제 브라우저 검사
pnpm build:registry     # shadcn CLI 레지스트리 생성 (apps/site/public/r/*.json)
pnpm check:packages     # publint --strict + attw --profile esm-only
pnpm storybook          # React Storybook (:6006, Vue: storybook-vue, Svelte: storybook-svelte)
pnpm dev                # 인터랙티브 문서 & 플레이그라운드
```

## 라이선스

[MIT](./LICENSE)
