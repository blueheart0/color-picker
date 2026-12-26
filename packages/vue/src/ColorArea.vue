<script setup lang="ts">
import {
  type ColorPickerLabels,
  type ColorPickerLocale,
  getLabels,
  type Hsva,
  pointToSV,
  stepSVFromKey,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { computed, ref } from "vue";

const props = withDefaults(
  defineProps<{
    hsva: Hsva;
    hex: string;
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
  change: [s: number, v: number];
  commit: [];
}>();

const areaRef = ref<HTMLDivElement>();
const dragging = ref(false);

const l = computed(() => getLabels(props.locale, props.labels));
const valueText = computed(() => l.value.describeColor(props.hsva));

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
    :data-dragging="dragging ? 'true' : undefined"
    role="slider"
    :aria-label="l.colorArea"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="Math.round(hsva.v * 100)"
    :aria-valuetext="valueText"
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
      :style="{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, backgroundColor: toSafeCssColor(hex) }"
    />
  </div>
</template>
