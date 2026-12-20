import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(pkgDir, "dist");

fs.rmSync(distDir, { recursive: true, force: true });
execFileSync("vite", ["build"], { cwd: pkgDir, stdio: "inherit" });
fs.copyFileSync(path.join(pkgDir, "../core/src/styles.css"), path.join(distDir, "styles.css"));

// Self-contained declaration without a relative `./ColorPicker.vue` import,
// so TypeScript `node16` / `nodenext` resolution (and `attw --profile esm-only`) pass cleanly.
const dts = `import type { ColorPickerTheme } from "@blueheart0/color-picker-core";
import type { ComponentOptionsMixin, ComponentProvideOptions, DefineComponent, PublicProps } from "vue";

export * from "@blueheart0/color-picker-core";
export type { ColorPickerTheme };

export interface ColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  enableAlpha?: boolean;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  recentColors?: string[];
}

export type ColorPickerComponent = DefineComponent<
  ColorPickerProps,
  {},
  {},
  {},
  {},
  ComponentOptionsMixin,
  ComponentOptionsMixin,
  {
    "update:modelValue": (hex: string) => void;
    "update:recentColors": (colors: string[]) => void;
    change: (hex: string) => void;
  },
  string,
  PublicProps,
  Readonly<ColorPickerProps> &
    Readonly<{
      "onUpdate:modelValue"?: (hex: string) => void;
      "onUpdate:recentColors"?: (colors: string[]) => void;
      onChange?: (hex: string) => void;
    }>,
  {
    defaultValue: string;
    enableAlpha: boolean;
    disabled: boolean;
    theme: ColorPickerTheme;
    recentColors: string[];
  },
  {},
  {},
  {},
  string,
  ComponentProvideOptions,
  false,
  {},
  any
>;

export declare const ColorPicker: ColorPickerComponent;
`;

fs.writeFileSync(path.join(distDir, "index.d.ts"), dts, "utf8");
console.log("Built @blueheart0/color-picker-vue");
