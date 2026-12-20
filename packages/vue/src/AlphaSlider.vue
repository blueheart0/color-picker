<script setup lang="ts">
import type { Rgba } from "@blueheart0/color-picker-core";
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    alpha: number;
    rgba: Rgba;
    rgbString: string;
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);

const emit = defineEmits<{
  change: [alpha: number];
  commit: [];
}>();

const COMMIT_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);

const alphaBg = computed(
  () => `linear-gradient(to right,transparent,rgb(${props.rgba.r} ${props.rgba.g} ${props.rgba.b}))`,
);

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
    aria-label="Alpha"
    min="0"
    max="100"
    :disabled="props.disabled"
    :value="Math.round(props.alpha * 100)"
    class="cp-range cp-range-alpha"
    :style="{ '--cp-alpha-gradient': alphaBg, '--cp-thumb-color': props.rgbString }"
    @input="onInput"
    @pointerup="emit('commit')"
    @keyup="onKeyUp"
  />
</template>
