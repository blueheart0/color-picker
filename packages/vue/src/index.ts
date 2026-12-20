import type { ColorPickerTheme } from "@blueheart0/color-picker-core";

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

export { default as ColorPicker } from "./ColorPicker.vue";
