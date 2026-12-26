<script setup lang="ts">
import { toSafeCssColor } from "@blueheart0/color-picker-core";

withDefaults(
  defineProps<{
    color: string;
    circle?: boolean;
  }>(),
  {
    circle: false,
  },
);
</script>

<template>
  <span data-slot="swatch" :class="['cp-swatch', circle && 'cp-swatch-circle']">
    <span class="cp-swatch-fill" :style="{ backgroundColor: toSafeCssColor(color) }" />
  </span>
</template>
