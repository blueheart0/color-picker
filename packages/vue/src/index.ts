import type {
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

export { default as AlphaSlider } from "./AlphaSlider.vue";
export { default as ChromeColorPicker } from "./ChromeColorPicker.vue";
export { default as CircleColorPicker } from "./CircleColorPicker.vue";
export { default as ColorArea } from "./ColorArea.vue";
export { default as ColorFormatInput } from "./ColorFormatInput.vue";
export { default as ColorPicker } from "./ColorPicker.vue";
export { default as ColorPickerPopover } from "./ColorPickerPopover.vue";
export { default as ColorSwatch } from "./ColorSwatch.vue";
export { default as CompactColorPicker } from "./CompactColorPicker.vue";
export { default as HueSlider } from "./HueSlider.vue";
export { default as SliderColorPicker } from "./SliderColorPicker.vue";
export { default as SwatchesColorPicker } from "./SwatchesColorPicker.vue";
export { default as SwatchGrid } from "./SwatchGrid.vue";
