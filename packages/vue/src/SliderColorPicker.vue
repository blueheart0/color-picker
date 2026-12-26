<script setup lang="ts">
import {
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorSnapshot,
  getContrastColor,
  getLabels,
  getLocaleDirection,
  getSliderSwatches,
  isSameColor,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { computed } from "vue";
import HueSlider from "./HueSlider.vue";
import { useColorController } from "./useColorController";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    outputFormat?: ColorFormat;
    disabled?: boolean;
    theme?: ColorPickerTheme;
    locale?: ColorPickerLocale;
    dir?: ColorPickerDirection;
    labels?: Partial<ColorPickerLabels>;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#3B82F6",
    outputFormat: "hex",
    disabled: false,
    theme: "neutral",
    locale: "en",
    dir: undefined,
    labels: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  change: [value: string];
  changeEnd: [value: string, snapshot: ColorSnapshot];
}>();

const l = computed(() => getLabels(props.locale, props.labels));
const resolvedDir = computed(() => props.dir ?? (getLocaleDirection(props.locale) === "rtl" ? "rtl" : undefined));

const { controller, snap, emitColor, commitColor } = useColorController({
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

const swatches = computed(() => getSliderSwatches(snap.value.hsva.h));

function onHueChange(h: number) {
  controller.setHue(h);
  emitColor();
}

function onSelectChip(s: number, v: number) {
  controller.setSV(s, v);
  commitColor();
}
</script>

<template>
  <div
    data-slot="slider-color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    :dir="resolvedDir"
    class="cp-root cp-slider-picker"
  >
    <HueSlider
      :hue="snap.hsva.h"
      :disabled="disabled"
      :locale="locale"
      :labels="labels"
      @change="onHueChange"
      @commit="commitColor"
    />
    <div class="cp-slider-strip" role="group" :aria-label="l.colorSwatches">
      <button
        v-for="chip in swatches"
        :key="chip.hex"
        type="button"
        data-slot="strip-swatch"
        :data-active="isSameColor(chip.hex, snap.hex) ? 'true' : undefined"
        :aria-label="l.selectColor(chip.hex)"
        :aria-pressed="isSameColor(chip.hex, snap.hex)"
        :title="chip.hex"
        :disabled="disabled"
        class="cp-strip-swatch"
        :style="{ backgroundColor: toSafeCssColor(chip.hex) }"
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
