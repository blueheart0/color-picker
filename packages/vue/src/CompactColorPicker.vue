<script setup lang="ts">
import {
  COMPACT_PALETTE,
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorSnapshot,
  getLabels,
  getLocaleDirection,
} from "@blueheart0/color-picker-core";
import { computed, ref, watch } from "vue";
import ColorSwatch from "./ColorSwatch.vue";
import SwatchGrid from "./SwatchGrid.vue";
import { useColorController } from "./useColorController";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    colors?: readonly string[];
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
    colors: () => COMPACT_PALETTE,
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
  commitColor();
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
  commitColor();
}
</script>

<template>
  <div
    data-slot="compact-color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    :dir="resolvedDir"
    class="cp-root cp-compact"
  >
    <SwatchGrid
      :colors="colors"
      :value="snap.hex"
      :columns="12"
      variant="square"
      :disabled="disabled"
      :locale="locale"
      :labels="labels"
      @select="onSelect"
    />
    <div class="cp-compact-footer">
      <ColorSwatch :color="snap.hex" />
      <input
        data-slot="hex-input"
        :aria-label="l.hexValue"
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
