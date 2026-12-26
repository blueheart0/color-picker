<script setup lang="ts">
import {
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  getContrastReport,
  getLabels,
  getLocaleDirection,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    foreground: string;
    background: string;
    locale?: ColorPickerLocale;
    dir?: ColorPickerDirection;
    labels?: Partial<ColorPickerLabels>;
  }>(),
  {
    locale: "en",
    dir: undefined,
    labels: undefined,
  },
);

const l = computed(() => getLabels(props.locale, props.labels));
const resolvedDir = computed(() => props.dir ?? (getLocaleDirection(props.locale) === "rtl" ? "rtl" : undefined));
const report = computed(() => getContrastReport(props.foreground, props.background));
</script>

<template>
  <div
    v-if="report"
    data-slot="contrast-badge"
    role="group"
    :dir="resolvedDir"
    class="cp-contrast-badge"
    :aria-label="`${l.contrastLabel}: ${report.ratio.toFixed(2)}:1 (${report.level})`"
  >
    <span
      class="cp-contrast-sample"
      :style="{ color: toSafeCssColor(foreground), backgroundColor: toSafeCssColor(background) }"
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
