# 변경 이력

[English](./CHANGELOG.md)

`@blueheart0/color-picker-*` 패키지의 주요 변경 사항을 기록합니다. 패키지는 함께 릴리스되며 항상 같은 버전을 씁니다.
형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/), 버전은 [유의적 버전](https://semver.org/lang/ko/)을 따릅니다.

## [Unreleased]

## [0.4.3] - 2026-12-26

### 추가

- `@blueheart0/color-picker-core`에 `toSafeCssColor(input, fallback)` 헬퍼를 추가·export하고, React · Vue 3 · Svelte의 모든 인라인 `backgroundColor` / `color` 바인딩에 적용해 CSS `url(...)` 주입 및 외부 리소스 요청을 차단.
- `ColorController.commit()`에 재진입 구독자 가드 및 리스너 스냅샷 순회 적용.
- React · Vue 3 · Svelte `ColorPickerPopover` 및 `ColorInput`에서 포커스가 트리거·다이얼로그 바깥으로 이동(`focusout`)할 때 포커스를 되돌리지 않고 자연스럽게 닫히도록 개선(`Escape` 시 트리거 복귀 유지).
- Svelte `ColorPickerPopover` 및 `ColorInput`에 결정적 SSR 다이얼로그 ID용 선택적 `id` prop 추가.

### 수정

- Vue 3(`useId()` 및 Vue 3.4 마운트 폴백) 및 Svelte(SSR 중 모듈 전역 카운터 변이 제거)의 SSR 하이드레이션 불일치 수정.
- Svelte 9개 컴포넌트의 `onChangeEnd` 콜백을 React · Vue 3와 동일하게 `(value, snapshot)`을 전달하도록 통일(`changeEnd` 이벤트 하위 호환 유지).
- `ColorInput` 기본 `variant`를 React · Vue 3 · Svelte 모두 `"chrome"`으로 통일.
- Vue · Svelte Storybook 컨트롤 패리티 보완(`Chrome` `contrastAgainst`, Vue `WithAlpha` `modelValue`, Svelte `Controlled` `recentColors`).
- shadcn 레지스트리 설명을 `EN/KO/JA/ZH/AR i18n with RTL`로 갱신.
- `ci.yml`, `pages.yml`, `release.yml`의 모든 GitHub Actions를 검증된 커밋 SHA로 고정하고 `release.yml`에 `npm view` 멱등성 검사를 추가해 부분 실패 재실행 시 이미 배포된 패키지를 안전하게 건너뛰도록 개선.

## [0.4.2] - 2026-12-26

### 추가

- `@blueheart0/color-picker-core/styles.css`에 Windows 고대비 / Forced Colors 모드(`@media (forced-colors: active)`) 지원 추가: 색상 트랙·스와치는 `forced-color-adjust: none`으로 색상을 보존하고 썸·포커스 링·선택 상태에 `Highlight`/`Canvas` 시스템 테두리 보장.
- 터치 환경(`@media (pointer: coarse)`)에서 소형 스와치 타깃을 WCAG 2.5.8 기준(≥ 24px)으로 보강하고 스크린리더 전용 `.cp-sr-only` 유틸리티 클래스 추가.
- 팝오버 열림 시 포커스 이동(WCAG 2.4.3): React · Vue 3 · Svelte `ColorPickerPopover`가 열릴 때 내부 첫 포커스 가능 요소(없으면 `tabindex="-1"` 다이얼로그)로 포커스를 이동하며 Escape/닫기 시 트리거 복귀 유지.
- React · Vue 3 · Svelte 전반에 `HueSlider`(`°`), `AlphaSlider`(`%`), `ColorWheel`(`°`, Svelte 패리티 포함)의 단위 포함 `aria-valuetext` 및 `ColorInput` 복사 완료 `aria-live="polite"` 스크린리더 알림 추가.
- `.cp-recent`, `.cp-swatch-grid`, `.cp-swatches-matrix`, `.cp-slider-strip`에 `role="group"` 및 다국어 `aria-label`(`recentColors` / `colorSwatches`) 연결.
- GitHub Pages 문서 사이트(`apps/site`)에 Skip link(`#main-content`), API/변형 테이블 `th[scope="col"]`, `role="tablist"` 좌/우/`Home`/`End` 키보드 이동 및 roving `tabIndex` 추가.
- `scripts/check-release.mjs`에 `apps/site/src/App.tsx` 버전 배지(`vX.Y.Z`) 일치 자동 검증 추가.

### 변경

- 연속 드래그 중 과도한 스크린리더 발화를 방지하기 위해 React · Vue 3 · Svelte `ContrastBadge`의 역할을 `role="status"`에서 `role="group"`(`aria-label` 유지)으로 변경.
- Svelte `ColorInput` 입력 필드의 `aria-label`을 React · Vue 3와 동일하게 `formatValue(outputFormat)`으로 통일.

## [0.4.1] - 2026-12-25

### 추가

- `@blueheart0/color-picker-core/styles.css`에 모션 커스텀 프로퍼티(`--cp-duration-fast`, `--cp-duration-normal`, `--cp-ease-out`) 추가.
- React · Vue 3 · Svelte의 `ColorPickerPopover`, `ColorInput`에 방향성 팝오버 등장·퇴장 애니메이션(`cp-popover-in-bottom`/`top`, `cp-popover-out-bottom`/`top`, `data-closing="true"`) 및 열림 시 트리거 셰브론 `180deg` 회전 추가.
- 드래그 인식 썸 슬라이딩: `.cp-sv-thumb`, `.cp-wheel-thumb`가 프리셋 클릭·키보드 이동 시 `90ms` 동안 부드럽게 미끄러지고, 포인터 드래그 중에는 `data-dragging="true"`로 `left`/`top` 전환을 즉시 해제.
- 버튼·슬라이더 썸(hover/active 헤일로·스케일)·입력창·스와치·활성 체크마크(`cp-check-pop`)·포맷 전환(`cp-format-in`)·복사 완료 체크(`data-copied="true"`)·`ContrastBadge` 색상 전환 마이크로 인터랙션 추가 (`prefers-reduced-motion` 준수).
- GitHub Pages 플레이그라운드 피커 변형 전환 및 버튼/칩/프리셋 인터랙션 보강, Playwright 실브라우저 모션·퇴장(`detached`)·`data-dragging`·동작 줄이기 검증 추가.

## [0.4.0] - 2026-12-24

### 추가

- 기존 영어·한국어에 더해 일본어(`"ja"`), 중국어(`"zh"`), 아랍어(`"ar"`) 내장 로케일 추가(`ColorPickerLocale = "en" | "ko" | "ja" | "zh" | "ar"`), 아랍어 후치 형용사 어순을 반영한 스크린 리더 색상 설명(`describeColor`) 포함.
- 코어·CSS 및 React · Vue 3 · Svelte 전 컴포넌트에 완전한 RTL 지원 추가:
  - `ColorPickerDirection`(`"ltr" | "rtl"`) 타입 및 `getLocaleDirection(locale)`(`"ar"` → `"rtl"`, 그 외 `"ltr"`) export.
  - 모든 프레임워크 컴포넌트에 `dir` prop 추가 (`locale="ar"` 시 자동 `dir="rtl"`, 미지정 시 상위 DOM 상속, 명시적 재정의 지원).
  - `computePopoverPosition(..., { dir })`에서 RTL 시 논리 정렬 `align="start"` / `"end"` 반전 및 `ColorPickerPopover`·`ColorInput`의 실시간 `getComputedStyle` 방향 감지 적용.
  - `[dir="rtl"]` 하위에서 `--cp-gradient-dir` 상속을 통해 Hue/Alpha 슬라이더 트랙 그라디언트를 `to left`로 자동 반전(Vite/LightningCSS 호환)하고, 색상 코드 입력·숫자 채널·대비율·2D SV/휠 좌표를 LTR로 BiDi 격리.
- 숫자 채널 ARIA 라벨 10종(`red`, `green`, `blue`, `alphaPercentage`, `hueChannel`, `saturationPercentage`, `lightnessPercentage`, `oklchLightnessPercentage`, `oklchChroma`, `oklchHue`) 전부 다국어화 및 임의 언어 커스터마이징용 `labels.describeColor` 훅 추가.
- `@blueheart0/color-picker-core`용 `vitest-cucumber` BDD 명세(`pnpm test:bdd`)와 Stryker 뮤테이션 테스트(`pnpm test:mutation`, `pnpm test:mutation:bdd`) 추가, Vue 3·Svelte 컴포넌트 테스트 보강, `scripts/browser-checks.mjs`에 Chromium 실브라우저 RTL 검증 추가.
- GitHub Pages 플레이그라운드에 EN/KO/JA/ZH/AR 로케일 및 `dir`(`자동`/`LTR`/`RTL`) 컨트롤 추가, React · Vue 3 · Svelte Storybook 3종의 실시간 `args` 전달 동기화 및 `JapaneseLocale`, `ChineseLocale`, `ArabicRtlLocale`, `RtlPopoverAndInput` 스토리 추가.

### 수정

- RTL 트리거 정렬을 위해 `.cp-popover-chevron`의 물리 속성 `margin-left`를 논리 속성 `margin-inline-start`로 교체.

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
