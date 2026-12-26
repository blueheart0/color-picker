<script setup lang="ts">
import {
  type ColorPickerLabels,
  type ColorPickerLocale,
  getLabels,
  pointToWheelHue,
  stepHueFromKey,
  toSafeCssColor,
  wheelHueThumbPosition,
} from "@blueheart0/color-picker-core";
import { computed, ref } from "vue";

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

const wheelRef = ref<HTMLDivElement>();
const dragging = ref(false);

const l = computed(() => getLabels(props.locale, props.labels));
const thumbPos = computed(() => wheelHueThumbPosition(props.hue));

function moveTo(e: PointerEvent) {
  const el = wheelRef.value;
  if (!el) return;
  const hue = pointToWheelHue(e.clientX, e.clientY, el.getBoundingClientRect());
  emit("change", hue);
}

function onPointerDown(e: PointerEvent) {
  if (props.disabled) return;
  dragging.value = true;
  const el = e.currentTarget as HTMLElement;
  if (typeof el.setPointerCapture === "function") {
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic or unsupported pointer capture.
    }
  }
  moveTo(e);
}

function onPointerMove(e: PointerEvent) {
  if (dragging.value && !props.disabled) moveTo(e);
}

function endDrag() {
  if (!dragging.value) return;
  dragging.value = false;
  emit("commit");
}

function cancelDrag() {
  dragging.value = false;
}

function onKeyDown(e: KeyboardEvent) {
  if (props.disabled) return;
  const next = stepHueFromKey(e.key, props.hue, e.shiftKey);
  if (next === null) return;
  e.preventDefault();
  emit("change", next);
  emit("commit");
}
</script>

<template>
  <div ref="wheelRef" data-slot="color-wheel" :data-dragging="dragging ? 'true' : undefined" class="cp-wheel">
    <div
      data-slot="wheel-ring"
      role="slider"
      :aria-label="l.colorWheel"
      :aria-valuemin="0"
      :aria-valuemax="360"
      :aria-valuenow="Math.round(hue)"
      :aria-valuetext="`${Math.round(hue)}°`"
      :aria-disabled="disabled || undefined"
      :tabindex="disabled ? -1 : 0"
      class="cp-wheel-ring"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="endDrag"
      @pointercancel="cancelDrag"
      @lostpointercapture="cancelDrag"
      @keydown="onKeyDown"
    />
    <span
      data-slot="wheel-thumb"
      class="cp-wheel-thumb"
      :style="{ left: `${thumbPos.left}%`, top: `${thumbPos.top}%`, backgroundColor: toSafeCssColor(`hsl(${hue} 100% 50%)`) }"
    />
    <div class="cp-wheel-inner">
      <slot />
    </div>
  </div>
</template>
