<script setup lang="ts">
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
    <span class="cp-swatch-fill" :style="{ background: color }" />
  </span>
</template>
