<script setup lang="ts">
import { COMPACT_PALETTE, type ColorPickerTheme } from "@blueheart0/color-picker-core";
import { ref, watch } from "vue";
import ColorSwatch from "./ColorSwatch.vue";
import SwatchGrid from "./SwatchGrid.vue";
import { useColorController } from "./useColorController";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    colors?: readonly string[];
    disabled?: boolean;
    theme?: ColorPickerTheme;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#3B82F6",
    colors: () => COMPACT_PALETTE,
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

const hexInput = ref(snap.value.hex);
let hexFocused = false;

watch(
  () => snap.value.hex,
  (next) => {
    if (!hexFocused) hexInput.value = next;
  },
);

function onSelect(c: string) {
  controller.setColor(c);
  emitColor();
}

function onHexFocus() {
  hexFocused = true;
}

function onHexInput(e: Event) {
  const value = (e.target as HTMLInputElement).value;
  hexInput.value = value;
  if (controller.setColor(value)) emitColor();
}

function onHexBlur() {
  hexFocused = false;
  hexInput.value = controller.snapshot.hex;
}

function onHexEnter() {
  hexFocused = false;
  hexInput.value = controller.snapshot.hex;
  emitColor();
}
</script>

<template>
  <div
    data-slot="compact-color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    class="cp-root cp-compact"
  >
    <SwatchGrid
      :colors="colors"
      :value="snap.hex"
      :columns="12"
      variant="square"
      :disabled="disabled"
      @select="onSelect"
    />
    <div class="cp-compact-footer">
      <ColorSwatch :color="snap.hex" />
      <input
        data-slot="hex-input"
        aria-label="Hex"
        :value="hexInput"
        :disabled="disabled"
        spellcheck="false"
        class="cp-hex-input"
        @focus="onHexFocus"
        @input="onHexInput"
        @blur="onHexBlur"
        @keydown.enter="onHexEnter"
      />
    </div>
  </div>
</template>
