import { svelte } from "@sveltejs/vite-plugin-svelte";
import react from "@vitejs/plugin-react";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), vue(), svelte()],
  resolve: {
    conditions: ["browser"],
    dedupe: ["react", "react-dom", "vue", "svelte"],
  },
  test: {
    environment: "jsdom",
    include: ["packages/*/src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["packages/core/src/**"],
      exclude: ["**/*.test.ts", "**/*.css", "**/*.feature"],
      thresholds: {
        statements: 92,
        branches: 84,
        functions: 95,
        lines: 95,
      },
    },
  },
});
