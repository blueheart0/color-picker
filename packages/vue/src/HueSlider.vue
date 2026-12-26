<script setup lang="ts">
import {
  type ColorPickerLabels,
  type ColorPickerLocale,
  getLabels,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    hue: number;
    disabled?: boolean;
    locale?: ColorPickerLocale;
    labels?: Partial<ColorPickerLabels>;
  }>(),
  {
    disabled: false,
    locale: "en",
    labels: undefined,
  },
);

const emit = defineEmits<{
  change: [hue: number];
  commit: [];
}>();

const COMMIT_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);
const l = computed(() => getLabels(props.locale, props.labels));
const thumbColor = computed(() => toSafeCssColor(`hsl(${props.hue} 100% 50%)`));

function onInput(e: Event) {
  emit("change", Number((e.target as HTMLInputElement).value));
}

function onKeyUp(e: KeyboardEvent) {
  if (COMMIT_KEYS.has(e.key)) emit("commit");
}
</script>

<template>
  <input
    type="range"
    data-slot="hue-slider"
    :aria-label="l.hueSlider"
    :aria-valuetext="`${Math.round(props.hue)}°`"
    min="0"
    max="360"
    :disabled="props.disabled"
    :value="Math.round(props.hue)"
    class="cp-range cp-range-hue"
    :style="{ '--cp-thumb-color': thumbColor }"
    @input="onInput"
    @pointerup="emit('commit')"
    @keyup="onKeyUp"
  />
</template>
