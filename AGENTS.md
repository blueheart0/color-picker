# AGENTS.md

`blueheart0/color-picker` 모노레포에서 작업하는 AI 에이전트를 위한 프로젝트 안내서입니다.

## 프로젝트 개요

- **목적**: 프레임워크 무관한 단일 코어 위에 React, Vue 3, Svelte 얇은 래퍼를 올린 shadcn/ui 스타일 컬러 피커 라이브러리.
- **현재 버전**: `0.4.3`.
- **런타임**: Node `>=22` (CI 기준 Node 22/24/26), `pnpm@12.29.0`, ESM 전용.

## 저장소 구조

- `packages/core` (`@blueheart0/color-picker-core`): 의존성 없는 색상 변환·파싱(HEX/RGB/HSL/OKLCH/`transparent`), `ColorController`, `stepSVFromKey`, `getContrastColor`/`getContrastRatio`/`getContrastReport`, `isSameColor`, 다국어·RTL(`getLabels`, `describeColor`, `getLocaleDirection` — EN/KO/JA/ZH/AR), 팔레트(`COMPACT_PALETTE`, `CIRCLE_PALETTE`, `SWATCH_GROUPS`, `getSliderSwatches`), `computePopoverPosition`(RTL `dir` 지원), EyeDropper/최근 색상 헬퍼 및 공통 자체 완결형 `src/styles.css`.
- `packages/react` (`@blueheart0/color-picker-react`): React 18/19 래퍼 (peer: `react >=18`, `react-dom >=18`).
- `packages/vue` (`@blueheart0/color-picker-vue`): Vue 3 래퍼 (peer: `vue ^3.4`).
- `packages/svelte` (`@blueheart0/color-picker-svelte`): Svelte 4/5 호환 래퍼 (peer: `svelte ^4.0.0 || ^5.0.0`).
- `apps/site`: GitHub Pages용 React + Vite 인터랙티브 플레이그라운드 및 문서 사이트 (라이트/시스템/다크 토글, 영/한 전환, 실시간 코드 스니펫, Vue/Svelte 테마 동기화 임베드).
- `apps/storybook-react`, `apps/storybook-vue`, `apps/storybook-svelte`: 프레임워크별 Storybook 3종 (상대 경로 `./` 빌드, `?globals=theme:dark|light` 동기화).
- `apps/shared/theme.css`: Storybook 3종 공통 Tailwind v4 + shadcn 토큰 테마.
- `docs/`: 영문(`*.md`) 및 한국어(`*.ko.md`) 문서 쌍 (`api`, `theming`, `releasing`).
- `scripts/`: `check-packages.mjs`(`publint --strict` + `attw --profile esm-only` + 매니페스트 검사), `check-release.mjs`(버전 일치 및 CHANGELOG 검증).

### 17종 대칭 컴포넌트 구성 (React · Vue · Svelte 동일)

- **완성형 프리셋 (7종)**: `ColorPicker`(Sketch형), `ChromeColorPicker`(2단 슬라이더 + `HEX ↔ RGB ↔ HSL ↔ OKLCH`), `WheelColorPicker`(원형 Hue 휠 + 내장 2D SV 영역), `CompactColorPicker`(24색 그리드 + `#HEX`), `CircleColorPicker`(14색 원형 + 자동 대비 체크), `SwatchesColorPicker`(8×5 쉐이드 매트릭스), `SliderColorPicker`(Hue 슬라이더 + 6단계 칩 바).
- **폼·트리거 (2종)**: `ColorInput`(폼 제출용 `name`, `clearable`/`copyable`/`allowEmpty`, 프리셋 팝오버), `ColorPickerPopover` (`variant` prop 또는 커스텀 `children`/`<slot />`, 뷰포트 자동 플립, 외부 클릭 닫기, `Escape` 닫기 및 트리거 포커스 복원).
- **조합형 프리미티브 (8종)**: `ColorArea`, `HueSlider`, `AlphaSlider`, `ColorWheel`, `ColorSwatch`, `SwatchGrid`, `ColorFormatInput`, `ContrastBadge`.

## 검증 명령어 (CI 기준)

PR/푸시 전에는 아래 CI 기준을 모두 만족해야 합니다.

```bash
pnpm lint                                      # Biome 검사 (0 errors, 0 warnings 유지)
pnpm check:release                             # 4개 패키지 버전 일치 및 CHANGELOG 섹션 확인
pnpm build                                     # packages/* 빌드 (타입체크보다 먼저 실행)
pnpm typecheck                                 # 전체 8개 워크스페이스 타입 검사
pnpm test:coverage                             # Core + React + Vue + Svelte + axe-core 테스트 및 커버리지
pnpm test:bdd                                  # vitest-cucumber BDD 명세 (packages/core)
pnpm test:mutation                             # Stryker 뮤테이션 테스트 (유닛)
pnpm test:mutation:bdd                         # Stryker 뮤테이션 테스트 (BDD)
pnpm test:browser                              # Playwright 실제 브라우저 검사
pnpm build:registry                            # shadcn CLI 레지스트리 생성 (apps/site/public/r/*.json)
node scripts/build-registry.mjs --check        # 레지스트리 최신 상태 검증
node --input-type=module -e "await import('./packages/core/dist/index.js'); await import('./packages/react/dist/index.js'); await import('./packages/vue/dist/index.js')"
pnpm check:packages                            # pack 후 publint --strict + attw --profile esm-only 검사
pnpm --filter site build
pnpm build-storybook
```

## 핵심 기술 컨벤션 및 주의사항

1. **자체 완결형 CSS (`packages/core/src/styles.css`)**:
   - 소비자 프로젝트에서 Tailwind `@source` 스캔 없이도 동작하도록 모든 스타일은 `packages/core/src/styles.css`에 정의하고, 4개 패키지 모두 `./styles.css`로 export합니다.
   - shadcn/ui CSS 변수(`--popover`, `--background`, `--border`, `--input`, `--ring`, `--radius`)가 있으면 자동으로 이어받고, 없으면 라이트/다크(`.dark`) 기본값으로 폴백합니다.
   - **슬라이더 규칙**: 알파 슬라이더는 이중 래퍼 없이 단일 `<input type="range" class="cp-range cp-range-alpha">`에 멀티 배경(그라디언트 + 체커보드)을 적용합니다. WebKit/Firefox 의사 요소 규칙은 반드시 별도 블록으로 분리하고, 썸 내부는 `--cp-thumb-color` 솔리드 프리뷰로 채웁니다.
   - 공개 선택자는 `[data-slot]` 및 `--cp-*` 커스텀 프로퍼티를 사용합니다.
2. **HEX 연속 타이핑 보호 (`hexFocused`)**:
   - `#abcdef` 입력 도중 `#abc` 단계에서 `#AABBCC`로 강제 덮어쓰여 6자리 입력이 깨지지 않도록, 포커스 중에는 `controller` 구독 콜백이 `hexInput` 문자열을 덮어쓰지 않고 `blur`/`Enter` 시 정규화합니다.
3. **`attw --profile esm-only` 패키징 규칙**:
   - `packages/vue/scripts/build.mjs`: 상대 `.vue` import가 없는 자체 완결형 `dist/index.d.ts`를 생성합니다. 새 export 추가 시 반드시 이 스크립트에도 타입 선언을 함께 추가하세요.
   - `packages/svelte/scripts/build.mjs`: `svelte-package` 실행 후 `dist/`의 모든 `*.svelte.d.ts`를 `*.d.svelte.ts`로 복사합니다.
   - `packages/svelte/tsconfig.json`: Svelte 4 `devDependencies` 기준 `svelte-check` 호환을 위해 `src/**/*.test.ts`는 `exclude`되어 있으며, 테스트는 루트 Vitest(Svelte 5)가 실행합니다.
4. **`ColorPickerPopover`의 `popover` 속성 가드**:
   - `jsdom` 및 구형 브라우저에서 `display: none` 숨김 문제를 피하기 위해, 리터럴 `popover="manual"` 속성을 템플릿에 쓰지 않고 런타임에 `typeof el.showPopover === "function"`일 때만 `setAttribute("popover", "manual")` 및 `showPopover()`를 호출합니다.
5. **Biome 및 문서 동시 관리**:
   - `pnpm lint`는 항상 **0 errors, 0 warnings**를 유지합니다.
   - 공개 API·컴포넌트·테마·릴리스 변경 시 `README.md`/`README.ko.md`, 4개 `packages/*/README.md`, `CHANGELOG.md`/`CHANGELOG.ko.md`, `docs/*.md`/`docs/*.ko.md`를 함께 갱신합니다.
   - 버전 범프·릴리스 시 위 문서 외에도 Storybook 3종(`apps/storybook-{react,vue,svelte}`), `apps/site`(버전 배지·라이브 예제 포함), `apps/site/public/r/*.json` 레지스트리까지 전체 외부 공개 산출물을 점검·동기화합니다.
6. **Git / 릴리스 워크플로**:
   - `blueheart0/color-picker` 저장소는 squash-only 병합과 병합 시 브랜치 자동 삭제를 사용합니다.
   - `packages/*/package.json` 4곳의 버전은 항상 동일하게 유지하고, 릴리스 시 `CHANGELOG(.ko).md` 날짜(`YYYY-MM-DD`) 확정 후 **Actions → Release → Run workflow**(`publish=true`)로 배포합니다.
   - 버전 범프·릴리스 시 모든 외부 공개 문서(`README*.md`, `packages/*/README.md`, `docs/*.md`), Storybook 3종(`apps/storybook-{react,vue,svelte}`), GitHub Pages 예제 사이트(`apps/site`, 버전 배지 및 라이브 예제 포함), shadcn 레지스트리(`apps/site/public/r/*.json`)를 반드시 함께 점검하고 최신 상태로 동기화합니다.

## 개인 위키(`llm-wiki`) 양방향 연동 규칙 (로컬 공용)

- **조회**: 과거 설계 결정·트러블슈팅을 추측하지 말고 먼저 `~/Develop/llm-wiki/index.md` 및 `wiki/concepts/dev-preferences.md`와 관련 페이지를 조회합니다.
- **기록**: 중요한 설계 결정·교훈을 남길 때는 기존 위키 페이지를 수정하지 말고 `~/Develop/llm-wiki/raw/remote/YYYY-MM-DD-color-picker-<주제>.md`로 새 파일만 추가합니다(비밀값 절대 금지).
