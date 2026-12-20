import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(pkgDir, "dist");

fs.rmSync(distDir, { recursive: true, force: true });
execFileSync("vite", ["build"], { cwd: pkgDir, stdio: "inherit" });
fs.copyFileSync(path.join(pkgDir, "../core/src/styles.css"), path.join(distDir, "styles.css"));

// Self-contained declarations without relative `.vue` imports,
// so TypeScript `node16` / `nodenext` resolution (and `attw --profile esm-only`) pass cleanly.
const dts = `import type {
  ColorFormat,
  ColorPickerTheme,
  ColorPickerVariant,
  ColorSnapshot,
  Hsva,
  PopoverAlign,
  PopoverSide,
  Rgba,
  SwatchGroup,
} from "@blueheart0/color-picker-core";
import type { ComponentOptionsMixin, ComponentProvideOptions, DefineComponent, PublicProps } from "vue";

export * from "@blueheart0/color-picker-core";
export type {
  ColorFormat,
  ColorPickerTheme,
  ColorPickerVariant,
  ColorSnapshot,
  Hsva,
  PopoverAlign,
  PopoverSide,
  Rgba,
  SwatchGroup,
};

type Empty = Record<string, never>;
type VueComp<
  Props,
  Emits extends Record<string, (...args: never[]) => void> = Empty,
  Listeners = Empty,
  Defaults = Empty,
> = DefineComponent<
  Props,
  Empty,
  Empty,
  Empty,
  Empty,
  ComponentOptionsMixin,
  ComponentOptionsMixin,
  Emits,
  string,
  PublicProps,
  Readonly<Props> & Readonly<Listeners>,
  Defaults,
  Empty,
  Empty,
  Empty,
  string,
  ComponentProvideOptions,
  false,
  Empty,
  unknown
>;

export interface ColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  enableAlpha?: boolean;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  recentColors?: string[];
}

export interface ColorAreaProps {
  hsva: Hsva;
  hex: string;
  disabled?: boolean;
}

export interface HueSliderProps {
  hue: number;
  disabled?: boolean;
}

export interface AlphaSliderProps {
  alpha: number;
  rgba: Rgba;
  rgbString: string;
  disabled?: boolean;
}

export interface ColorSwatchProps {
  color: string;
  circle?: boolean;
}

export interface SwatchGridProps {
  colors: readonly string[];
  value?: string;
  columns?: number;
  variant?: "square" | "circle";
  disabled?: boolean;
}

export interface ColorFormatInputProps {
  snapshot: ColorSnapshot;
  format?: ColorFormat;
  defaultFormat?: ColorFormat;
  allowFormatToggle?: boolean;
  enableAlpha?: boolean;
  disabled?: boolean;
}

export interface ChromeColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  enableAlpha?: boolean;
  defaultFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
}

export interface CompactColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  colors?: readonly string[];
  disabled?: boolean;
  theme?: ColorPickerTheme;
}

export interface CircleColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  colors?: readonly string[];
  columns?: number;
  disabled?: boolean;
  theme?: ColorPickerTheme;
}

export interface SwatchesColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  groups?: readonly SwatchGroup[];
  disabled?: boolean;
  theme?: ColorPickerTheme;
}

export interface SliderColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  disabled?: boolean;
  theme?: ColorPickerTheme;
}

export interface ColorPickerPopoverProps {
  modelValue?: string;
  defaultValue?: string;
  open?: boolean;
  defaultOpen?: boolean;
  variant?: ColorPickerVariant;
  enableAlpha?: boolean;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  recentColors?: string[];
  colors?: readonly string[];
  groups?: readonly SwatchGroup[];
  side?: PopoverSide;
  align?: PopoverAlign;
  triggerLabel?: string;
}

export type ColorPickerComponent = VueComp<
  ColorPickerProps,
  {
    "update:modelValue": (hex: string) => void;
    "update:recentColors": (colors: string[]) => void;
    change: (hex: string) => void;
  },
  {
    "onUpdate:modelValue"?: (hex: string) => void;
    "onUpdate:recentColors"?: (colors: string[]) => void;
    onChange?: (hex: string) => void;
  },
  {
    defaultValue: string;
    enableAlpha: boolean;
    disabled: boolean;
    theme: ColorPickerTheme;
    recentColors: string[];
  }
>;

export type ColorAreaComponent = VueComp<
  ColorAreaProps,
  {
    change: (s: number, v: number) => void;
    commit: () => void;
  },
  {
    onChange?: (s: number, v: number) => void;
    onCommit?: () => void;
  },
  { disabled: boolean }
>;

export type HueSliderComponent = VueComp<
  HueSliderProps,
  {
    change: (hue: number) => void;
    commit: () => void;
  },
  {
    onChange?: (hue: number) => void;
    onCommit?: () => void;
  },
  { disabled: boolean }
>;

export type AlphaSliderComponent = VueComp<
  AlphaSliderProps,
  {
    change: (alpha: number) => void;
    commit: () => void;
  },
  {
    onChange?: (alpha: number) => void;
    onCommit?: () => void;
  },
  { disabled: boolean }
>;

export type ColorSwatchComponent = VueComp<ColorSwatchProps, Empty, Empty, { circle: boolean }>;

export type SwatchGridComponent = VueComp<
  SwatchGridProps,
  { select: (color: string) => void },
  { onSelect?: (color: string) => void },
  { value: string; variant: "square" | "circle"; disabled: boolean }
>;

export type ColorFormatInputComponent = VueComp<
  ColorFormatInputProps,
  {
    "update:format": (format: ColorFormat) => void;
    colorString: (input: string) => void;
    rgbChange: (r: number, g: number, b: number) => void;
    hslChange: (h: number, sPercent: number, lPercent: number) => void;
    alphaChange: (alpha: number) => void;
    commit: () => void;
  },
  {
    "onUpdate:format"?: (format: ColorFormat) => void;
    onColorString?: (input: string) => void;
    onRgbChange?: (r: number, g: number, b: number) => void;
    onHslChange?: (h: number, sPercent: number, lPercent: number) => void;
    onAlphaChange?: (alpha: number) => void;
    onCommit?: () => void;
  },
  { defaultFormat: ColorFormat; allowFormatToggle: boolean; enableAlpha: boolean; disabled: boolean }
>;

export type ChromeColorPickerComponent = VueComp<
  ChromeColorPickerProps,
  {
    "update:modelValue": (hex: string) => void;
    change: (hex: string) => void;
  },
  {
    "onUpdate:modelValue"?: (hex: string) => void;
    onChange?: (hex: string) => void;
  },
  { defaultValue: string; enableAlpha: boolean; defaultFormat: ColorFormat; disabled: boolean; theme: ColorPickerTheme }
>;

export type CompactColorPickerComponent = VueComp<
  CompactColorPickerProps,
  {
    "update:modelValue": (hex: string) => void;
    change: (hex: string) => void;
  },
  {
    "onUpdate:modelValue"?: (hex: string) => void;
    onChange?: (hex: string) => void;
  },
  { defaultValue: string; colors: readonly string[]; disabled: boolean; theme: ColorPickerTheme }
>;

export type CircleColorPickerComponent = VueComp<
  CircleColorPickerProps,
  {
    "update:modelValue": (hex: string) => void;
    change: (hex: string) => void;
  },
  {
    "onUpdate:modelValue"?: (hex: string) => void;
    onChange?: (hex: string) => void;
  },
  { defaultValue: string; colors: readonly string[]; columns: number; disabled: boolean; theme: ColorPickerTheme }
>;

export type SwatchesColorPickerComponent = VueComp<
  SwatchesColorPickerProps,
  {
    "update:modelValue": (hex: string) => void;
    change: (hex: string) => void;
  },
  {
    "onUpdate:modelValue"?: (hex: string) => void;
    onChange?: (hex: string) => void;
  },
  { defaultValue: string; groups: readonly SwatchGroup[]; disabled: boolean; theme: ColorPickerTheme }
>;

export type SliderColorPickerComponent = VueComp<
  SliderColorPickerProps,
  {
    "update:modelValue": (hex: string) => void;
    change: (hex: string) => void;
  },
  {
    "onUpdate:modelValue"?: (hex: string) => void;
    onChange?: (hex: string) => void;
  },
  { defaultValue: string; disabled: boolean; theme: ColorPickerTheme }
>;

export type ColorPickerPopoverComponent = VueComp<
  ColorPickerPopoverProps,
  {
    "update:modelValue": (hex: string) => void;
    "update:open": (open: boolean) => void;
    "update:recentColors": (colors: string[]) => void;
    change: (hex: string) => void;
  },
  {
    "onUpdate:modelValue"?: (hex: string) => void;
    "onUpdate:open"?: (open: boolean) => void;
    "onUpdate:recentColors"?: (colors: string[]) => void;
    onChange?: (hex: string) => void;
  },
  {
    defaultValue: string;
    defaultOpen: boolean;
    variant: ColorPickerVariant;
    enableAlpha: boolean;
    disabled: boolean;
    theme: ColorPickerTheme;
    recentColors: string[];
    side: PopoverSide;
    align: PopoverAlign;
    triggerLabel: string;
  }
>;

export declare const ColorPicker: ColorPickerComponent;
export declare const ColorArea: ColorAreaComponent;
export declare const HueSlider: HueSliderComponent;
export declare const AlphaSlider: AlphaSliderComponent;
export declare const ColorSwatch: ColorSwatchComponent;
export declare const SwatchGrid: SwatchGridComponent;
export declare const ColorFormatInput: ColorFormatInputComponent;
export declare const ChromeColorPicker: ChromeColorPickerComponent;
export declare const CompactColorPicker: CompactColorPickerComponent;
export declare const CircleColorPicker: CircleColorPickerComponent;
export declare const SwatchesColorPicker: SwatchesColorPickerComponent;
export declare const SliderColorPicker: SliderColorPickerComponent;
export declare const ColorPickerPopover: ColorPickerPopoverComponent;
`;

fs.writeFileSync(path.join(distDir, "index.d.ts"), dts, "utf8");
console.log("Built @blueheart0/color-picker-vue");
