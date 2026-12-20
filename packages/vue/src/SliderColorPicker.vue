<script setup lang="ts">
import { type ColorPickerTheme, getContrastColor, getSliderSwatches, isSameColor } from "@blueheart0/color-picker-core";
import { computed } from "vue";
import HueSlider from "./HueSlider.vue";
import { useColorController } from "./useColorController";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    disabled?: boolean;
    theme?: ColorPickerTheme;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#3B82F6",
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

const swatches = computed(() => getSliderSwatches(snap.value.hsva.h));

function onHueChange(h: number) {
  controller.setHue(h);
  emitColor();
}

function onSelectChip(s: number, v: number) {
  controller.setSV(s, v);
  emitColor();
}
</script>

<template>
  <div
    data-slot="slider-color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    class="cp-root cp-slider-picker"
  >
    <HueSlider
      :hue="snap.hsva.h"
      :disabled="disabled"
      @change="onHueChange"
      @commit="emitColor"
    />
    <div class="cp-slider-strip">
      <button
        v-for="chip in swatches"
        :key="chip.hex"
        type="button"
        data-slot="strip-swatch"
        :data-active="isSameColor(chip.hex, snap.hex) ? 'true' : undefined"
        :aria-label="`Select shade ${chip.hex}`"
        :aria-pressed="isSameColor(chip.hex, snap.hex)"
        :title="chip.hex"
        :disabled="disabled"
        class="cp-strip-swatch"
        :style="{ background: chip.hex }"
        @click="onSelectChip(chip.s, chip.v)"
      >
        <svg
          v-if="isSameColor(chip.hex, snap.hex)"
          aria-hidden="true"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          :stroke="getContrastColor(chip.hex)"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </button>
    </div>
  </div>
</template>
