import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["packages/core/src/**/*.test.ts"],
    // @amiceli/vitest-cucumber splits Given/When/Then into separate test() calls, while
    // @stryker-mutator/vitest-runner always filters perTest. Exclude BDD specs here so
    // unit tests guarantee accurate mutant kills; run `pnpm test:mutation:bdd` for BDD mutation checks.
    exclude: ["**/features/**/*.test.ts"],
  },
});
