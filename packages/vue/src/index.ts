import type {
  ColorFormat,
  ColorPickerDirection,
  ColorPickerLabels,
  ColorPickerLocale,
  ColorPickerTheme,
  ColorPickerVariant,
  ColorSnapshot,
  ContrastLevel,
  ContrastReport,
  Hsva,
  Oklcha,
  PopoverAlign,
  PopoverSide,
  Rgba,
  SwatchGroup,
} from "@blueheart0/color-picker-core";

export * from "@blueheart0/color-picker-core";
export type {
  ColorFormat,
  ColorPickerDirection,
  ColorPickerLabels,
  ColorPickerLocale,
  ColorPickerTheme,
  ColorPickerVariant,
  ColorSnapshot,
  ContrastLevel,
  ContrastReport,
  Hsva,
  Oklcha,
  PopoverAlign,
  PopoverSide,
  Rgba,
  SwatchGroup,
};

export interface ColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  enableAlpha?: boolean;
  outputFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  recentColors?: string[];
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  contrastAgainst?: string;
  name?: string;
}

export interface ColorAreaProps {
  hsva: Hsva;
  hex: string;
  disabled?: boolean;
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
}

export interface HueSliderProps {
  hue: number;
  disabled?: boolean;
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
}

export interface AlphaSliderProps {
  alpha: number;
  rgba: Rgba;
  rgbString: string;
  disabled?: boolean;
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
}

export interface ColorWheelProps {
  hue: number;
  disabled?: boolean;
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
}

export interface ContrastBadgeProps {
  foreground: string;
  background: string;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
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
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
}

export interface ColorFormatInputProps {
  snapshot: ColorSnapshot;
  format?: ColorFormat;
  defaultFormat?: ColorFormat;
  allowFormatToggle?: boolean;
  enableAlpha?: boolean;
  disabled?: boolean;
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
}

export interface ChromeColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  enableAlpha?: boolean;
  defaultFormat?: ColorFormat;
  outputFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  contrastAgainst?: string;
}

export interface WheelColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  enableAlpha?: boolean;
  defaultFormat?: ColorFormat;
  outputFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  contrastAgainst?: string;
}

export interface CompactColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  colors?: readonly string[];
  outputFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
}

export interface CircleColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  colors?: readonly string[];
  columns?: number;
  outputFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
}

export interface SwatchesColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  groups?: readonly SwatchGroup[];
  outputFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
}

export interface SliderColorPickerProps {
  modelValue?: string;
  defaultValue?: string;
  outputFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
}

export interface ColorPickerPopoverProps {
  modelValue?: string;
  defaultValue?: string;
  open?: boolean;
  defaultOpen?: boolean;
  variant?: ColorPickerVariant;
  enableAlpha?: boolean;
  outputFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  recentColors?: string[];
  colors?: readonly string[];
  groups?: readonly SwatchGroup[];
  side?: PopoverSide;
  align?: PopoverAlign;
  triggerLabel?: string;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  contrastAgainst?: string;
}

export interface ColorInputProps {
  modelValue?: string;
  defaultValue?: string;
  name?: string;
  allowEmpty?: boolean;
  clearable?: boolean;
  copyable?: boolean;
  placeholder?: string;
  variant?: ColorPickerVariant;
  outputFormat?: ColorFormat;
  enableAlpha?: boolean;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  contrastAgainst?: string;
  theme?: ColorPickerTheme;
  disabled?: boolean;
  recentColors?: string[];
  colors?: readonly string[];
  groups?: readonly SwatchGroup[];
  side?: PopoverSide;
  align?: PopoverAlign;
}

export { default as AlphaSlider } from "./AlphaSlider.vue";
export { default as ChromeColorPicker } from "./ChromeColorPicker.vue";
export { default as CircleColorPicker } from "./CircleColorPicker.vue";
export { default as ColorArea } from "./ColorArea.vue";
export { default as ColorFormatInput } from "./ColorFormatInput.vue";
export { default as ColorInput } from "./ColorInput.vue";
export { default as ColorPicker } from "./ColorPicker.vue";
export { default as ColorPickerPopover } from "./ColorPickerPopover.vue";
export { default as ColorSwatch } from "./ColorSwatch.vue";
export { default as ColorWheel } from "./ColorWheel.vue";
export { default as CompactColorPicker } from "./CompactColorPicker.vue";
export { default as ContrastBadge } from "./ContrastBadge.vue";
export { default as HueSlider } from "./HueSlider.vue";
export { default as SliderColorPicker } from "./SliderColorPicker.vue";
export { default as SwatchesColorPicker } from "./SwatchesColorPicker.vue";
export { default as SwatchGrid } from "./SwatchGrid.vue";
export { default as WheelColorPicker } from "./WheelColorPicker.vue";
