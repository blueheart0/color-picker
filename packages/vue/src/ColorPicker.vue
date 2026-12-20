<script setup lang="ts">
import {
  ColorController,
  type ColorSnapshot,
  isEyeDropperSupported,
  pickWithEyeDropper,
  pointToSV,
  pushRecentColor,
} from "@blueheart0/color-picker-core";
import { computed, onBeforeUnmount, ref, shallowRef, watch } from "vue";

const props = withDefaults(defineProps<{ modelValue?: string; enableAlpha?: boolean; recentColors?: string[] }>(), {
  modelValue: "#FF0000",
  enableAlpha: false,
  recentColors: () => [],
});
const emit = defineEmits<{
  "update:modelValue": [hex: string];
  "update:recentColors": [colors: string[]];
  change: [hex: string];
}>();

const controller = new ColorController(props.modelValue);
const snap = shallowRef<ColorSnapshot>(controller.snapshot);
const hexInput = ref("");
const area = ref<HTMLDivElement>();
let dragging = false;
let emitted = "";

const out = (s: ColorSnapshot) => (props.enableAlpha ? s.hexa : s.hex);
const off = controller.subscribe((s) => {
  snap.value = s;
  hexInput.value = out(s);
});
onBeforeUnmount(off);
emitted = out(snap.value);

watch(
  () => props.modelValue,
  (v) => {
    if (v.toUpperCase() !== emitted.toUpperCase()) controller.setColor(v);
  },
);

const CHECKER = "repeating-conic-gradient(#d4d4d8 0% 25%, transparent 0% 50%) 50% / 10px 10px";
const hsva = computed(() => snap.value.hsva);
const rgba = computed(() => snap.value.rgba);
const areaBg = computed(
  () => `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hsva.value.h} 100% 50%))`,
);
const alphaBg = computed(
  () => `linear-gradient(to right,transparent,rgb(${rgba.value.r} ${rgba.value.g} ${rgba.value.b}))`,
);
const eyeDropper = isEyeDropperSupported();

function push() {
  const next = out(controller.snapshot);
  emitted = next;
  emit("update:modelValue", next);
  emit("change", next);
}
function commit() {
  push();
  emit("update:recentColors", pushRecentColor(props.recentColors, controller.snapshot.hex));
}
function moveTo(e: PointerEvent) {
  const { s, v } = pointToSV(e.clientX, e.clientY, area.value!.getBoundingClientRect());
  controller.setSV(s, v);
  push();
}
function onDown(e: PointerEvent) {
  dragging = true;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  moveTo(e);
}
function onMove(e: PointerEvent) {
  if (dragging) moveTo(e);
}
function onUp() {
  dragging = false;
  commit();
}
function onKey(e: KeyboardEvent) {
  const step = e.shiftKey ? 0.1 : 0.01;
  const d: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, step],
    ArrowDown: [0, -step],
  };
  if (!d[e.key]) return;
  e.preventDefault();
  controller.setSV(hsva.value.s + d[e.key][0], hsva.value.v + d[e.key][1]);
  commit();
}
function onHue(e: Event) {
  controller.setHue(Number((e.target as HTMLInputElement).value));
  push();
}
function onAlpha(e: Event) {
  controller.setAlpha(Number((e.target as HTMLInputElement).value) / 100);
  push();
}
function onHex(e: Event) {
  const v = (e.target as HTMLInputElement).value;
  hexInput.value = v;
  if (controller.setColor(v)) push();
}
function onRgb(ch: "r" | "g" | "b", e: Event) {
  const n = { r: rgba.value.r, g: rgba.value.g, b: rgba.value.b, [ch]: Number((e.target as HTMLInputElement).value) };
  controller.setRgb(n.r, n.g, n.b);
  push();
}
async function pick() {
  const picked = await pickWithEyeDropper();
  if (picked && controller.setColor(picked)) commit();
}
function useRecent(c: string) {
  controller.setColor(c);
  commit();
}
</script>

<template>
  <div class="w-64 space-y-3 rounded-lg border bg-popover p-3 text-popover-foreground shadow-md">
    <div
      ref="area"
      role="slider"
      aria-label="Saturation and brightness"
      :aria-valuemin="0"
      :aria-valuemax="100"
      :aria-valuenow="Math.round(hsva.v * 100)"
      :aria-valuetext="`saturation ${Math.round(hsva.s * 100)}%, brightness ${Math.round(hsva.v * 100)}%`"
      tabindex="0"
      class="relative h-36 w-full cursor-crosshair touch-none rounded-md"
      :style="{ backgroundImage: areaBg }"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @keydown="onKey"
    >
      <span
        class="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow ring-1 ring-black/30"
        :style="{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, background: snap.hex }"
      />
    </div>

    <input
      type="range"
      aria-label="Hue"
      min="0"
      max="360"
      :value="Math.round(hsva.h)"
      class="cp-range h-3 w-full cursor-pointer appearance-none rounded-full"
      style="background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)"
      @input="onHue"
      @pointerup="commit"
    />

    <div v-if="enableAlpha" class="rounded-full" :style="{ background: CHECKER }">
      <input
        type="range"
        aria-label="Alpha"
        min="0"
        max="100"
        :value="Math.round(hsva.a * 100)"
        class="cp-range h-3 w-full cursor-pointer appearance-none rounded-full"
        :style="{ background: alphaBg }"
        @input="onAlpha"
        @pointerup="commit"
      />
    </div>

    <div class="flex items-center gap-2">
      <button
        v-if="eyeDropper"
        type="button"
        aria-label="Pick color from screen"
        class="inline-flex size-8 shrink-0 items-center justify-center rounded-md border bg-background text-sm hover:bg-accent"
        @click="pick"
      >
        ⌖
      </button>
      <span class="size-8 shrink-0 rounded-md border" :style="{ background: CHECKER }">
        <span class="block size-full rounded-md" :style="{ background: snap.rgbString }" />
      </span>
      <input
        aria-label="Hex"
        :value="hexInput"
        spellcheck="false"
        class="h-8 w-full min-w-0 rounded-md border border-input bg-background px-2 font-mono text-sm uppercase"
        @input="onHex"
        @blur="hexInput = out(controller.snapshot)"
        @keydown.enter="commit"
      />
    </div>

    <div class="grid grid-cols-3 gap-2">
      <label v-for="ch in (['r', 'g', 'b'] as const)" :key="ch" class="text-center text-xs uppercase text-muted-foreground">
        <input
          type="number"
          min="0"
          max="255"
          :value="rgba[ch]"
          class="mb-0.5 h-8 w-full rounded-md border border-input bg-background px-1 text-center text-sm text-foreground"
          @input="onRgb(ch, $event)"
          @blur="commit"
        />
        {{ ch }}
      </label>
    </div>

    <div v-if="recentColors.length" class="flex flex-wrap gap-1.5">
      <button
        v-for="c in recentColors"
        :key="c"
        type="button"
        :title="c"
        :aria-label="`Use recent color ${c}`"
        class="size-5 rounded border"
        :style="{ background: c }"
        @click="useRecent(c)"
      />
    </div>
  </div>
</template>
