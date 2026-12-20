<script setup lang="ts">
import {
  type ColorPickerLabels,
  type ColorPickerLocale,
  getContrastReport,
  getLabels,
} from "@blueheart0/color-picker-core";
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    foreground: string;
    background: string;
    locale?: ColorPickerLocale;
    labels?: Partial<ColorPickerLabels>;
  }>(),
  {
    locale: "en",
    labels: undefined,
  },
);

const l = computed(() => getLabels(props.locale, props.labels));
const report = computed(() => getContrastReport(props.foreground, props.background));
</script>

<template>
  <div
    v-if="report"
    data-slot="contrast-badge"
    role="status"
    class="cp-contrast-badge"
    :aria-label="`${l.contrastLabel}: ${report.ratio.toFixed(2)}:1 (${report.level})`"
  >
    <span
      class="cp-contrast-sample"
      :style="{ color: foreground, background: background }"
      aria-hidden="true"
    >
      Aa
    </span>
    <span class="cp-contrast-ratio">{{ report.ratio.toFixed(2) }}:1</span>
    <span class="cp-contrast-pill" :data-pass="report.aa ? 'true' : 'false'">
      {{ report.level }}
    </span>
  </div>
</template>
