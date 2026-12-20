import path from "node:path";
import type { StorybookConfig } from "@storybook/svelte-vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { mergeConfig } from "vite";

const root = path.resolve(import.meta.dirname, "../../..");

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)", "../src/**/*.mdx"],
  addons: ["@storybook/addon-docs"],
  framework: { name: "@storybook/svelte-vite", options: {} },
  core: { disableTelemetry: true },
  // Use the packages' sources directly, so stories reflect library changes without a build step.
  viteFinal: (viteConfig, { configType }) =>
    mergeConfig(viteConfig, {
      plugins: [svelte(), tailwindcss()],
      // Relative assets, so the build works under any sub-path (e.g. /color-picker/storybook/react/).
      base: configType === "PRODUCTION" ? "./" : "/",
      resolve: {
        alias: {
          "@blueheart0/color-picker-core/styles.css": path.join(root, "packages/core/src/styles.css"),
          "@blueheart0/color-picker-core": path.join(root, "packages/core/src/index.ts"),
          "@blueheart0/color-picker-svelte": path.join(root, "packages/svelte/src/lib/index.ts"),
        },
      },
    }),
};

export default config;
