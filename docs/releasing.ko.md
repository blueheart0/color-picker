# 릴리스 가이드

[English](./releasing.md)

4개 패키지는 항상 동일한 버전을 공유하며 함께 배포됩니다.

1. `packages/*/package.json` 4곳의 `version`을 동일하게 올립니다.
2. `CHANGELOG.md`와 `CHANGELOG.ko.md`에 `## [x.y.z] - YYYY-MM-DD` 섹션을 작성합니다.
3. 외부에 노출되는 모든 표면을 점검·갱신합니다: `README.md`/`README.ko.md`, `packages/*/README.md`, `docs/*.md`/`docs/*.ko.md`, Storybook 3종(`apps/storybook-{react,vue,svelte}`), GitHub Pages 사이트(`apps/site`, 버전 배지와 예제 포함), shadcn 레지스트리(`pnpm build:registry`).
4. 로컬 검증: `pnpm lint && pnpm build && pnpm typecheck && pnpm test:coverage && pnpm check:packages && pnpm check:release`.
5. `main`에 반영 후 **Actions → Release → Run workflow**를 실행합니다. (`publish=false`: dry run, `publish=true`: npm 배포 + 태그·GitHub 릴리스 생성)
