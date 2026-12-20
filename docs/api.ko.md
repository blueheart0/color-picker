# API 레퍼런스

[English](./api.md)

## 피커 프리셋

6종 완성형 피커 + `ColorPickerPopover` + 6종 조합형 프리미티브가 `@blueheart0/color-picker-react`, `-vue`, `-svelte` 3개 패키지에서 동일한 이름으로 export됩니다.

| 컴포넌트              | 설명                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `ColorPicker`         | Sketch형 올라운더: 2D SV 영역, Hue/Alpha 슬라이더, 스포이드, HEX + RGB/A%, 최근 색상.                                     |
| `ChromeColorPicker`   | 압축형 인스펙터: 풀블리드 SV 영역, 원형 스와치 + 2단 Hue/Alpha 슬라이더, `HEX ↔ RGB ↔ HSL` 전환.                          |
| `CompactColorPicker`  | 24색 사각 팔레트 그리드 + 하단 `#HEX` 입력.                                                                               |
| `CircleColorPicker`   | 14색 원형 스와치 그리드 + 자동 WCAG 대비 체크 표시.                                                                       |
| `SwatchesColorPicker` | 8개 색상군 × 5단계 명도 매트릭스 (`groups` 커스텀 가능).                                                                  |
| `SliderColorPicker`   | 초슬림 Hue 슬라이더 + 현재 Hue 기반 6단계 명도/채도 칩.                                                                   |
| `ColorPickerPopover`  | `[■ #HEX]` 트리거 버튼 + 뷰포트 자동 플립 팝오버 (`variant` 또는 커스텀 슬롯, `Escape` 닫기·포커스 복원, 외부 클릭 닫기). |

## 조합형 프리미티브

`ColorArea`, `HueSlider`, `AlphaSlider`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`.

## 코어 유틸리티 (`@blueheart0/color-picker-core`)

- `ColorController`: `setSV`, `setHue`, `setAlpha`, `setRgb`, `setHsl`, `setColor`, `subscribe`, `snapshot`
- 변환·파싱: `parseColor` (HEX/RGB/HSL), `hsvToRgb`, `rgbToHsv`, `hsvToHsl`, `hslToHsv`, `rgbaToHex`, `formatRgb`, `formatHsl`, `clamp`
- 대비·비교: `getRelativeLuminance`, `getContrastColor`, `isSameColor`
- 팔레트·팝오버 배치: `COMPACT_PALETTE`, `CIRCLE_PALETTE`, `SWATCH_GROUPS`, `getSliderSwatches`, `computePopoverPosition`
- 키보드·브라우저 헬퍼: `pointToSV`, `stepSVFromKey`, `isEyeDropperSupported`, `pickWithEyeDropper`, `pushRecentColor`
