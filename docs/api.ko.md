# API 레퍼런스

[English](./api.md)

## 컴포넌트 Props

| Prop (React / Svelte / Vue)      | 타입                                                     | 기본값      | 설명                                                                                       |
| -------------------------------- | -------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------ |
| `value` / `value` / `modelValue` | `string`                                                 | `"#FF0000"` | 제어 색상 문자열 (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`).             |
| `defaultValue`                   | `string`                                                 | `"#FF0000"` | 비제어 초기 색상 (React / Vue).                                                            |
| `enableAlpha`                    | `boolean`                                                | `false`     | 알파 슬라이더와 `A%` 숫자 입력(`0`–`100`)을 표시하고 `a < 1`이면 `#RRGGBBAA`를 반환합니다. |
| `disabled`                       | `boolean`                                                | `false`     | 모든 컨트롤과 포인터 드래그를 비활성화합니다.                                              |
| `theme`                          | `"neutral" \| "ocean" \| "emerald" \| "amber" \| "rose"` | `"neutral"` | 내장 테두리/포커스 링 프리셋.                                                              |
| `recentColors`                   | `string[]`                                               | `[]`        | 채널 입력 아래에 표시되는 최근 색상 스와치 목록.                                           |
| `className` / `class`            | `string`                                                 | —           | `.cp-root`에 병합되는 추가 클래스.                                                         |

### 이벤트 / 콜백

- **React**: `onChange(hex: string)`, `onRecentColorsChange(colors: string[])`
- **Vue**: `@update:modelValue`, `@update:recentColors`, `@change`
- **Svelte**: `bind:value`, `bind:recentColors`, `on:change` (`CustomEvent<string>`)

## 키보드 지원 (SV 영역)

- `ArrowLeft` / `ArrowRight`: 채도 ±1% (`Shift` 조합 시 ±10%)
- `ArrowUp` / `ArrowDown`: 명도 ±1% (`Shift` 조합 시 ±10%)
- `Home` / `End`: 채도 `0%` / `100%`
- `PageUp` / `PageDown`: 명도 ±10%
