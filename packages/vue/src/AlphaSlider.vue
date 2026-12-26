<script setup lang="ts">
import {
  type ColorPickerLabels,
  type ColorPickerLocale,
  getLabels,
  type Rgba,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    alpha: number;
    rgba: Rgba;
    rgbString: string;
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
  change: [alpha: number];
  commit: [];
}>();

const COMMIT_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);
const l = computed(() => getLabels(props.locale, props.labels));

const alphaBg = computed(
  () =>
    `linear-gradient(var(--cp-gradient-dir, to right),transparent,rgb(${props.rgba.r} ${props.rgba.g} ${props.rgba.b}))`,
);
const thumbColor = computed(() => toSafeCssColor(props.rgbString));

function onInput(e: Event) {
  emit("change", Number((e.target as HTMLInputElement).value) / 100);
}

function onKeyUp(e: KeyboardEvent) {
  if (COMMIT_KEYS.has(e.key)) emit("commit");
}
</script>

<template>
  <input
    type="range"
    data-slot="alpha-slider"
    :aria-label="l.alphaSlider"
    :aria-valuetext="`${Math.round(props.alpha * 100)}%`"
    min="0"
    max="100"
    :disabled="props.disabled"
    :value="Math.round(props.alpha * 100)"
    class="cp-range cp-range-alpha"
    :style="{ '--cp-alpha-gradient': alphaBg, '--cp-thumb-color': thumbColor }"
    @input="onInput"
    @pointerup="emit('commit')"
    @keyup="onKeyUp"
  />
</template>
