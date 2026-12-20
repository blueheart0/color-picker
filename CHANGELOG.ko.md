# 변경 이력

[English](./CHANGELOG.md)

`@blueheart0/color-picker-*` 패키지의 주요 변경 사항을 기록합니다. 패키지는 함께 릴리스되며 항상 같은 버전을 씁니다.
형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/), 버전은 [유의적 버전](https://semver.org/lang/ko/)을 따릅니다.

## [Unreleased]

## [0.3.0] - 2026-12-20

### 추가

- 네이티브 `OKLCH`/`OKLCHA` 지원(`rgbToOklch`, `oklchToRgb`, `formatOklch`, `parseColor`의 `oklch(...)` 및 `"transparent"` 파싱, `ColorController.setOklch`, `ColorSnapshot.oklcha`/`oklchString`, `formatSnapshot`).
- React · Vue 3 · Svelte 3종에 `onChangeEnd` / `changeEnd` 커밋 콜백(`ColorSnapshot` 페이로드) 및 `outputFormat`(`"hex" | "rgb" | "hsl" | "oklch"`) 추가.
- 폼 친화 `<ColorInput />` 컴포넌트(`name` hidden input, `copyable`, `clearable`, `allowEmpty`, 팝오버 트리거) 추가.
- `ColorWheel` 프리미티브 및 `WheelColorPicker` 레이아웃 추가(`pointToWheelHue`, `wheelHueThumbPosition`, `stepHueFromKey`).
- 실시간 WCAG `ContrastBadge` 컴포넌트(`getContrastRatio`, `getContrastReport`, `contrastAgainst` prop) 추가.
- 내장 `locale`(`"en" | "ko"`), `labels` 오버라이드, 스크린 리더용 `describeColor` 설명(`packages/core/src/i18n.ts`) 추가.
- 숫자 채널 `Shift + ArrowUp/Down` 10배 스텝(`stepChannelFromKey`) 지원.
- Vitest 커버리지 임계값 강제(`statements: 92`, `branches: 84`, `functions: 95`, `lines: 95`), Playwright 실브라우저 검증(`pnpm test:browser`), 정적 shadcn CLI 레지스트리 생성기(`pnpm build:registry`, `apps/site/public/r/*.json`) 추가.
- React · Vue 3 · Svelte Storybook 신규 스토리(`Wheel`, `ColorInputField`, `ContrastChecker`, `KoreanLocale`) 및 플레이그라운드 `OKLCH` 인스펙터·대비 토글·shadcn 설치 명령 추가.

## [0.2.0] - 2026-12-20

### 추가

- React · Vue 3 · Svelte 3종에 신규 피커 5종(`ChromeColorPicker`, `CompactColorPicker`, `CircleColorPicker`, `SwatchesColorPicker`, `SliderColorPicker`), 조합형 프리미티브 6종(`ColorArea`, `HueSlider`, `AlphaSlider`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`), 뷰포트 자동 플립 팝오버 트리거(`ColorPickerPopover`) 추가.
- `@blueheart0/color-picker-core`에 HSL/HSLA 변환·파싱·포맷(`hsvToHsl`, `hslToHsv`, `formatHsl`, `ColorController.setHsl`), WCAG 대비 계산(`getContrastColor`), 색상 동치 비교(`isSameColor`), 공통 팔레트(`COMPACT_PALETTE`, `CIRCLE_PALETTE`, `SWATCH_GROUPS`, `getSliderSwatches`), `computePopoverPosition` 추가.
- 4개 패키지 모두 자체 완결형 `styles.css`(`./styles.css`) export 추가: `--cp-*` 커스텀 프로퍼티, shadcn/ui 토큰 자동 브리지, 다크 모드 체커보드/표면 폴백, 5종 테마 프리셋(`neutral`, `ocean`, `emerald`, `amber`, `rose`).
- React · Vue 3 · Svelte 래퍼에 `disabled`, `theme` prop 및 `enableAlpha` 시 `A%` 숫자 입력 채널 추가.
- `@blueheart0/color-picker-core`에 `stepSVFromKey` 키보드 유틸(`Arrow*`, `Home`, `End`, `PageUp`, `PageDown`) 추가.
- React · Vue 3 · Svelte 렌더링/인터랙션/`axe-core` 접근성 테스트 및 `scripts/check-packages.mjs`에 `attw --profile esm-only` 검증 추가.
- 인터랙티브 문서 & 플레이그라운드 사이트 고도화(라이트/시스템/다크 토글, 영/한 전환, 색상 인스펙터, 코드 스니펫 복사).

### 수정

- `#abcdef` 입력 도중 `#abc` 단계에서 `#AABBCC`로 강제 덮어쓰여 6자리 HEX 타이핑이 깨지던 문제 수정.
- `clamp()`, `pointToSV()`, `setRgb()`에 `NaN`/`Infinity`/0크기 방어 추가.
- 슬라이더 썸 WebKit/Firefox 수직 중앙 정렬 및 알파 슬라이더 하단 baseline 여백 제거.
- EyeDropper 감지를 SSR 안전하게 마운트 이후로 이동하고 인라인 SVG 스포이드 아이콘으로 교체.
- `pointercancel` / `lostpointercapture` 드래그 해제 및 슬라이더 키보드 조작 커밋 추가.
- `@blueheart0/color-picker-vue`, `@blueheart0/color-picker-svelte`의 `attw --profile esm-only` 타입 해석 오류 해결.

## [0.1.0] - 2026-12-20

### 추가

- `@blueheart0/color-picker-core`: HSV/RGB/HEX 변환, 색상 문자열 파서, `ColorController`, EyeDropper·최근 색상 헬퍼.
- `@blueheart0/color-picker-react`, `-vue`, `-svelte`: 채도/명도 영역, Hue·Alpha 슬라이더, HEX/RGB 입력, EyeDropper, 최근 색상을 갖춘 shadcn 스타일 컬러 피커.
