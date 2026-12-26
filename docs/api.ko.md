# API 레퍼런스

[English](./api.md)

**17종 컴포넌트**(프리셋 7종, 폼·트리거 2종, 프리미티브 8종)가 `@blueheart0/color-picker-react`, `@blueheart0/color-picker-vue`, `@blueheart0/color-picker-svelte` 3개 패키지에서 동일한 이름으로 export됩니다.

## 공통 Props 및 이벤트

| Prop / 이벤트               | 타입                                               | 설명                                                                                                                                                                                                     |
| --------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value` / `defaultValue`    | `string`                                           | 제어/비제어 색상 값. Vue는 `v-model`, Svelte는 `bind:value`를 사용합니다.                                                                                                                                |
| `outputFormat`              | `"hex" │ "rgb" │ "hsl" │ "oklch"`                  | 출력 값(`onChange`, `onChangeEnd`/`changeEnd`, `v-model`, `bind:value`)의 형식입니다. 기본값 `"hex"`. Vue에서는 `output-format` prop을 사용합니다.                                                       |
| `enableAlpha`               | `boolean`                                          | 편집·슬라이더·출력 값에 알파를 포함합니다.                                                                                                                                                               |
| `onChangeEnd` / `changeEnd` | `(value: string, snapshot: ColorSnapshot) => void` | 포인터 업, 키보드 커밋, Enter/blur, 프리셋 클릭 등 상호작용이 확정될 때 한 번 호출되며 형식화된 값과 전체 스냅샷을 전달합니다. React/Svelte는 `onChangeEnd` prop, Vue/Svelte는 `changeEnd` 이벤트입니다. |
| `locale`                    | `"en" │ "ko" │ "ja" │ "zh" │ "ar"`                 | 내장 영어/한국어/일본어/중국어/아랍어 UI 및 스크린리더 라벨(모든 숫자 채널 포함)입니다. `"ar"` 지정 시 자동으로 RTL이 적용됩니다. 기본값 `"en"`.                                                         |
| `dir`                       | `"ltr" │ "rtl"`                                    | 레이아웃/텍스트 방향을 명시적으로 재정의합니다. 미지정 시 `locale="ar"`이면 `"rtl"`, 그 외에는 상위 DOM 방향을 상속합니다.                                                                               |
| `labels`                    | `Partial<ColorPickerLabels>`                       | 임의 언어 지원을 위해 `getLabels(locale)` 결과에 덮어쓸 라벨 오버라이드(`describeColor` 포함)입니다.                                                                                                     |
| `contrastAgainst`           | `string`                                           | 배경색(`parseColor` 지원 형식). `ColorPicker`, `ChromeColorPicker`, `WheelColorPicker`, `ColorPickerPopover`, `ColorInput`에서 실시간 WCAG `ContrastBadge`를 렌더링합니다.                               |
| `name`                      | `string`                                           | 폼 제출용 숨김 `<input name>`을 렌더링합니다(`ColorPicker`, `ColorInput`).                                                                                                                               |
| `clearable`                 | `boolean`                                          | `ColorInput` 전용: 빈 값으로 지우는 버튼을 표시합니다.                                                                                                                                                   |
| `copyable`                  | `boolean`                                          | `ColorInput` 전용: 현재 값을 복사하는 버튼을 표시합니다.                                                                                                                                                 |
| `allowEmpty`                | `boolean`                                          | `ColorInput` 전용: 잘못된 입력을 되돌리지 않고 빈 문자열 값을 허용합니다.                                                                                                                                |
| `disabled`, `theme`         | `boolean`, `ColorPickerTheme`                      | 상호작용을 비활성화하고 내장 테마(`neutral`, `ocean`, `emerald`, `amber`, `rose`)를 선택합니다.                                                                                                          |

## 프리셋 (7종)

| 컴포넌트              | 설명                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `ColorPicker`         | Sketch형 올라운더: 2D SV 영역, Hue/Alpha 슬라이더, 스포이드, HEX + RGB/A% 입력, 최근 색상, 선택적 WCAG 대비 배지.               |
| `ChromeColorPicker`   | 압축형 인스펙터: 풀블리드 SV 영역, 원형 스와치 + 2단 Hue/Alpha 슬라이더, `HEX ↔ RGB ↔ HSL ↔ OKLCH` 형식 전환, 선택적 대비 배지. |
| `WheelColorPicker`    | 원형 Hue 휠과 내장 2D SV 영역, 선택적 Alpha 슬라이더, `HEX ↔ RGB ↔ HSL ↔ OKLCH` 형식 입력, 선택적 대비 배지.                    |
| `CompactColorPicker`  | 24색 사각 팔레트 그리드 + 하단 `#HEX` 입력.                                                                                     |
| `CircleColorPicker`   | 14색 원형 스와치 그리드 + 자동 WCAG 대비 체크 표시.                                                                             |
| `SwatchesColorPicker` | 8개 색상군 × 5단계 명도 매트릭스 (`groups` 커스텀 가능).                                                                        |
| `SliderColorPicker`   | 초슬림 Hue 슬라이더 + 현재 Hue 기반 6단계 명도/채도 칩.                                                                         |

## 폼·트리거 컴포넌트 (2종)

| 컴포넌트             | 설명                                                                                                                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ColorInput`         | 폼 친화적 색상 입력: 스와치 트리거 + 직접 입력 필드(HEX/RGB/HSL/OKLCH 파싱), `variant`(기본 `"chrome"`) 선택 시 해당 프리셋 팝오버, 숨김 `name` 입력, 선택적 `clearable`/`copyable`/`allowEmpty`, 대비 배지, SSR 안전 다이얼로그 ID. |
| `ColorPickerPopover` | `[■ #HEX]` 트리거 버튼 + 뷰포트 자동 플립 팝오버 (`variant` 또는 커스텀 슬롯, `Escape` 닫기·포커스 복원, 외부 클릭·외부 `focusout` 닫기, SSR 안전 다이얼로그 ID). `side`/`align`, `locale`, `contrastAgainst` 지원.                  |

## 조합형 프리미티브 (8종)

- `ColorArea`: 포인터 캡처 및 키보드 내비게이션(`Arrow*`, `Home`, `End`, `PageUp`, `PageDown`)을 갖춘 2D 채도/명도 보드.
- `HueSlider`: 솔리드 썸 색상 프리뷰가 있는 단일 엘리먼트 무지개 `<input type="range">`.
- `AlphaSlider`: 체커보드 + 그라디언트 단일 엘리먼트 `<input type="range">`.
- `ColorWheel`: 포인터 캡처 및 키보드 내비게이션(`Arrow*`, `Shift + Arrow*` 15° 스텝, `PageUp`/`PageDown`, `Home`/`End`)을 갖춘 원형 Hue 링. 중앙에 children 선택 가능.
- `ColorSwatch`: 체커보드 배경 프리뷰 스와치(사각형 또는 `circle`).
- `SwatchGrid`: 자동 대비 체크 표시가 있는 사각/원형 스와치 그리드.
- `ColorFormatInput`: 선택적 형식 전환 버튼(`HEX ↔ RGB ↔ HSL ↔ OKLCH`)이 있는 `HEX` / `RGB(A)` / `HSL(A)` / `OKLCH(A)` 입력 바.
- `ContrastBadge`: 전경/배경 색상 쌍의 실시간 WCAG 2.1 대비율 및 `AAA` / `AA` / `AA Large` / `Fail` 배지.

## 접근성

- `HueSlider`, `AlphaSlider`, `ColorWheel`은 단위 형식의 `aria-valuetext`(`°`, `%`)를 노출합니다.
- `ColorInput`은 시각적으로 숨긴 `aria-live="polite"` 영역(`.cp-sr-only`)으로 복사 완료를 알립니다.
- `ContrastBadge`는 드래그 중 과도한 라이브 알림을 피하도록 `role="group"`과 `aria-label`을 사용합니다.
- 최근 색상(`.cp-recent`)과 스와치 컨테이너(`.cp-swatch-grid`, `.cp-swatches-matrix`, `.cp-slider-strip`)는 지역화된 `aria-label`(`recentColors` / `colorSwatches`)과 함께 `role="group"`을 사용합니다.
- `ColorPickerPopover`와 `ColorInput`은 열릴 때 첫 번째 포커스 가능한 컨트롤(없으면 다이얼로그 폴백)로 포커스를 이동하고, 외부 `focusout` 시 포커스를 뺏지 않고 닫히며, `Escape` 시 트리거로 포커스를 복원합니다.

## 코어 유틸리티 (`@blueheart0/color-picker-core`)

- `ColorController`: `setSV`, `setHue`, `setAlpha`, `setRgb`, `setHsl`, `setOklch`, `setColor`, `subscribe`, `snapshot` (`hex`, `hexa`, `rgbString`, `hslString`, `oklchString`, `hsva`, `rgba`, `hsla`, `oklcha`)
- 변환·포맷·파싱: `parseColor` (HEX/RGB/HSL/OKLCH/`transparent`), `toSafeCssColor`, `hsvToRgb`, `rgbToHsv`, `hsvToHsl`, `hslToHsv`, `rgbToOklch`, `oklchToRgb`, `rgbaToHex`, `formatRgb`, `formatHsl`, `formatOklch`, `formatSnapshot`, `snapshotFrom`, `clamp`
- 대비·비교: `getRelativeLuminance`, `getContrastRatio`, `getContrastReport`, `getContrastColor`, `isSameColor`
- 다국어·RTL: `getLabels`, `describeColor`, `getLocaleDirection` (EN/KO/JA/ZH/AR 라벨, 숫자 채널 ARIA 라벨, 스크린리더 색상 설명, `"ar"` 자동 RTL 및 `labels.describeColor` 커스텀 훅)
- 팔레트·팝오버 배치: `COMPACT_PALETTE`, `CIRCLE_PALETTE`, `SWATCH_GROUPS`, `getSliderSwatches`, `computePopoverPosition` (`dir: "ltr" | "rtl"`로 RTL `start`/`end` 정렬 지원)
- 키보드·브라우저 헬퍼: `pointToSV`, `stepSVFromKey`, `pointToWheelHue`, `wheelHueThumbPosition`, `stepHueFromKey`, `stepChannelFromKey`, `isEyeDropperSupported`, `pickWithEyeDropper`, `pushRecentColor`
- 타입: `ColorFormat`, `ColorPickerLocale`, `ColorPickerDirection`, `ColorPickerLabels`, `ColorSnapshot`, `ColorPickerTheme`, `ContrastLevel`, `ContrastReport`, `Oklcha`
