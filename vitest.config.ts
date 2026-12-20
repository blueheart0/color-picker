import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["packages/*/src/**/*.test.ts"],
    coverage: { provider: "v8", include: ["packages/core/src/**"], exclude: ["**/*.test.ts"] },
  },
});
