<script setup lang="ts">
import {
  type ColorPickerTheme,
  getContrastColor,
  isSameColor,
  SWATCH_GROUPS,
  type SwatchGroup,
} from "@blueheart0/color-picker-core";
import { useColorController } from "./useColorController";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    groups?: readonly SwatchGroup[];
    disabled?: boolean;
    theme?: ColorPickerTheme;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#3B82F6",
    groups: () => SWATCH_GROUPS,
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

function onSelect(c: string) {
  controller.setColor(c);
  emitColor();
}
</script>

<template>
  <div
    data-slot="swatches-color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    class="cp-root cp-swatches"
  >
    <div class="cp-swatches-matrix" :style="{ '--cp-group-cols': String(groups.length) }">
      <div v-for="group in groups" :key="group.name" class="cp-swatch-col">
        <button
          v-for="c in group.colors"
          :key="c"
          type="button"
          data-slot="shade-swatch"
          :data-active="isSameColor(c, snap.hex) ? 'true' : undefined"
          :aria-label="`${group.name} ${c}`"
          :aria-pressed="isSameColor(c, snap.hex)"
          :title="`${group.name} ${c}`"
          :disabled="disabled"
          class="cp-shade-btn"
          :style="{ background: c }"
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
