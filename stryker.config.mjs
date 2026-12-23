/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  packageManager: "pnpm",
  testRunner: "vitest",
  plugins: ["@stryker-mutator/vitest-runner"],
  vitest: {
    configFile: "vitest.stryker.config.ts",
    related: true,
  },
  // @stryker-mutator/vitest-runner uses perTest filtering against self-contained unit tests.
  // For vitest-cucumber Given/When/Then specs, use `pnpm test:mutation:bdd` (stryker.bdd.config.mjs).
  coverageAnalysis: "perTest",
  ignoreStatic: false,
  mutate: [
    "packages/core/src/**/*.ts",
    "!packages/core/src/**/*.test.ts",
    "!packages/core/src/index.ts",
    "!packages/core/src/features/**",
  ],
  ignorePatterns: [
    "apps/**",
    "docs/**",
    "coverage/**",
    "reports/**",
    ".stryker-tmp/**",
    "packages/*/dist/**",
    "packages/svelte/.svelte-kit/**",
  ],
  reporters: ["progress", "clear-text", "html", "json"],
  htmlReporter: { fileName: "reports/mutation/index.html" },
  jsonReporter: { fileName: "reports/mutation/mutation.json" },
  thresholds: { high: 90, low: 80, break: 80 },
};
