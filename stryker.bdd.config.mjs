/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  packageManager: "pnpm",
  testRunner: "command",
  commandRunner: { command: "pnpm test:bdd" },
  coverageAnalysis: "off",
  // The command runner executes full vitest-cucumber scenarios (Given -> When -> Then).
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
  htmlReporter: { fileName: "reports/mutation-bdd/index.html" },
  jsonReporter: { fileName: "reports/mutation-bdd/mutation.json" },
  thresholds: { high: 85, low: 75, break: 75 },
};
