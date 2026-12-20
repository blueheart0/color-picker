<script setup lang="ts">
import { type Hsva, pointToSV, stepSVFromKey } from "@blueheart0/color-picker-core";
import { computed, ref } from "vue";

const props = withDefaults(
  defineProps<{
    hsva: Hsva;
    hex: string;
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);

const emit = defineEmits<{
  change: [s: number, v: number];
  commit: [];
}>();

const areaRef = ref<HTMLDivElement>();
let dragging = false;

const areaBg = computed(
  () => `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${props.hsva.h} 100% 50%))`,
);

function moveTo(e: PointerEvent) {
  const el = areaRef.value;
  if (!el) return;
  const { s, v } = pointToSV(e.clientX, e.clientY, el.getBoundingClientRect());
  emit("change", s, v);
}

function onPointerDown(e: PointerEvent) {
  if (props.disabled) return;
  dragging = true;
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
  if (dragging && !props.disabled) moveTo(e);
}

function endDrag() {
  if (!dragging) return;
  dragging = false;
  emit("commit");
}

function cancelDrag() {
  dragging = false;
}

function onKeyDown(e: KeyboardEvent) {
  if (props.disabled) return;
  const next = stepSVFromKey(e.key, props.hsva, e.shiftKey);
  if (!next) return;
  e.preventDefault();
  emit("change", next.s, next.v);
  emit("commit");
}
</script>

<template>
  <div
    ref="areaRef"
    data-slot="area"
    role="slider"
    aria-label="Saturation and brightness"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="Math.round(hsva.v * 100)"
    :aria-valuetext="`saturation ${Math.round(hsva.s * 100)}%, brightness ${Math.round(hsva.v * 100)}%`"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : 0"
    class="cp-area"
    :style="{ backgroundImage: areaBg }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="endDrag"
    @pointercancel="cancelDrag"
    @lostpointercapture="cancelDrag"
    @keydown="onKeyDown"
  >
    <span
      data-slot="sv-thumb"
      class="cp-sv-thumb"
      :style="{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, background: hex }"
    />
  </div>
</template>
