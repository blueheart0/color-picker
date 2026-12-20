<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    hue: number;
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);

const emit = defineEmits<{
  change: [hue: number];
  commit: [];
}>();

const COMMIT_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);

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
    aria-label="Hue"
    min="0"
    max="360"
    :disabled="props.disabled"
    :value="Math.round(props.hue)"
    class="cp-range cp-range-hue"
    :style="{ '--cp-thumb-color': `hsl(${props.hue} 100% 50%)` }"
    @input="onInput"
    @pointerup="emit('commit')"
    @keyup="onKeyUp"
  />
</template>
