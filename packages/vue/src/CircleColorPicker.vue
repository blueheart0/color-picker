<script setup lang="ts">
import {
  CIRCLE_PALETTE,
  type ColorFormat,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorSnapshot,
} from "@blueheart0/color-picker-core";
import SwatchGrid from "./SwatchGrid.vue";
import { useColorController } from "./useColorController";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    colors?: readonly string[];
    columns?: number;
    outputFormat?: ColorFormat;
    disabled?: boolean;
    theme?: ColorPickerTheme;
    locale?: ColorPickerLocale;
    labels?: Partial<ColorPickerLabels>;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#3B82F6",
    colors: () => CIRCLE_PALETTE,
    columns: 7,
    outputFormat: "hex",
    disabled: false,
    theme: "neutral",
    locale: "en",
    labels: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  change: [value: string];
  changeEnd: [value: string, snapshot: ColorSnapshot];
}>();

const { controller, snap, commitColor } = useColorController({
  modelValue: () => props.modelValue,
  defaultValue: () => props.defaultValue,
  outputFormat: () => props.outputFormat,
  onEmit: (value) => {
    emit("update:modelValue", value);
    emit("change", value);
  },
  onChangeEnd: (value, snapshot) => {
    emit("changeEnd", value, snapshot);
  },
});

function onSelect(c: string) {
  controller.setColor(c);
  commitColor();
}
</script>

<template>
  <div
    data-slot="circle-color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    class="cp-root cp-circle"
  >
    <SwatchGrid
      :colors="colors"
      :value="snap.hex"
      :columns="columns"
      variant="circle"
      :disabled="disabled"
      :locale="locale"
      :labels="labels"
      @select="onSelect"
    />
  </div>
</template>
