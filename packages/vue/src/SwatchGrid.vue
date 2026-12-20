<script setup lang="ts">
import { getContrastColor, isSameColor } from "@blueheart0/color-picker-core";
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    colors: readonly string[];
    value?: string;
    columns?: number;
    variant?: "square" | "circle";
    disabled?: boolean;
  }>(),
  {
    value: "",
    columns: undefined,
    variant: "square",
    disabled: false,
  },
);

const emit = defineEmits<{
  select: [color: string];
}>();

const cols = computed(() => props.columns ?? (props.variant === "circle" ? 7 : 12));
</script>

<template>
  <div
    data-slot="swatch-grid"
    :data-variant="variant"
    class="cp-swatch-grid"
    :style="{ '--cp-cols': String(cols) }"
  >
    <button
      v-for="c in colors"
      :key="c"
      type="button"
      data-slot="swatch-item"
      :data-active="isSameColor(c, value) ? 'true' : undefined"
      :aria-label="`Select color ${c}`"
      :aria-pressed="isSameColor(c, value)"
      :title="c"
      :disabled="disabled"
      :class="variant === 'circle' ? 'cp-circle-swatch' : 'cp-grid-swatch'"
      :style="{ background: c }"
      @click="emit('select', c)"
    >
      <svg
        v-if="isSameColor(c, value)"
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
</template>
