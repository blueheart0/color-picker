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
  isSameColor,
  SWATCH_GROUPS,
  type SwatchGroup,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { computed } from "vue";
import { useColorController } from "./useColorController";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    groups?: readonly SwatchGroup[];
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
    groups: () => SWATCH_GROUPS,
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
    data-slot="swatches-color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    :dir="resolvedDir"
    class="cp-root cp-swatches"
  >
    <div
      class="cp-swatches-matrix"
      role="group"
      :aria-label="l.colorSwatches"
      :style="{ '--cp-group-cols': String(groups.length) }"
    >
      <div v-for="group in groups" :key="group.name" class="cp-swatch-col">
        <button
          v-for="c in group.colors"
          :key="c"
          type="button"
          data-slot="shade-swatch"
          :data-active="isSameColor(c, snap.hex) ? 'true' : undefined"
          :aria-label="`${group.name} ${l.selectColor(c)}`"
          :aria-pressed="isSameColor(c, snap.hex)"
          :title="`${group.name} ${c}`"
          :disabled="disabled"
          class="cp-shade-btn"
          :style="{ backgroundColor: toSafeCssColor(c) }"
          @click="onSelect(c)"
        >
          <svg
            v-if="isSameColor(c, snap.hex)"
            aria-hidden="true"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            :stroke="getContrastColor(c)"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
