<script setup lang="ts">
import { CIRCLE_PALETTE, type ColorPickerTheme } from "@blueheart0/color-picker-core";
import SwatchGrid from "./SwatchGrid.vue";
import { useColorController } from "./useColorController";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    colors?: readonly string[];
    columns?: number;
    disabled?: boolean;
    theme?: ColorPickerTheme;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#3B82F6",
    colors: () => CIRCLE_PALETTE,
    columns: 7,
    disabled: false,
    theme: "neutral",
  },
);

const emit = defineEmits<{
  "update:modelValue": [hex: string];
  change: [hex: string];
}>();

const { controller, snap, emitColor } = useColorController({
  modelValue: () => props.modelValue,
  defaultValue: () => props.defaultValue,
  onEmit: (hex) => {
    emit("update:modelValue", hex);
    emit("change", hex);
  },
});

function onSelect(c: string) {
  controller.setColor(c);
  emitColor();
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
      @select="onSelect"
    />
  </div>
</template>
