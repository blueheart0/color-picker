<script setup lang="ts">
import {
  ColorController,
  type ColorPickerTheme,
  type ColorSnapshot,
  clamp,
  isEyeDropperSupported,
  pickWithEyeDropper,
  pointToSV,
  pushRecentColor,
  stepSVFromKey,
} from "@blueheart0/color-picker-core";
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    enableAlpha?: boolean;
    disabled?: boolean;
    theme?: ColorPickerTheme;
    recentColors?: string[];
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#FF0000",
    enableAlpha: false,
    disabled: false,
    theme: "neutral",
    recentColors: () => [],
  },
);
const emit = defineEmits<{
  "update:modelValue": [hex: string];
  "update:recentColors": [colors: string[]];
  change: [hex: string];
}>();

const controller = new ColorController(props.modelValue ?? props.defaultValue);
const snap = shallowRef<ColorSnapshot>(controller.snapshot);
const hexInput = ref("");
const area = ref<HTMLDivElement>();
const eyeDropper = ref(false);
let dragging = false;
let hexFocused = false;
let emitted = "";

const out = (s: ColorSnapshot) => (props.enableAlpha ? s.hexa : s.hex);
const off = controller.subscribe((s) => {
  snap.value = s;
  if (!hexFocused) hexInput.value = out(s);
});
onMounted(() => {
  eyeDropper.value = isEyeDropperSupported();
});
onBeforeUnmount(off);
emitted = out(snap.value);

watch(
  () => props.modelValue,
  (v) => {
    if (v !== undefined && v.toUpperCase() !== emitted.toUpperCase()) controller.setColor(v);
  },
);
watch(
  () => props.enableAlpha,
  () => {
    if (!hexFocused) hexInput.value = out(controller.snapshot);
  },
);

const COMMIT_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);
const CHANNEL_LABELS = { r: "Red", g: "Green", b: "Blue" } as const;
const CHANNELS = ["r", "g", "b"] as const;

const hsva = computed(() => snap.value.hsva);
const rgba = computed(() => snap.value.rgba);
const areaBg = computed(
  () => `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hsva.value.h} 100% 50%))`,
);
const alphaBg = computed(
  () => `linear-gradient(to right,transparent,rgb(${rgba.value.r} ${rgba.value.g} ${rgba.value.b}))`,
);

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
  const el = area.value;
  if (!el) return;
  const { s, v } = pointToSV(e.clientX, e.clientY, el.getBoundingClientRect());
  controller.setSV(s, v);
  push();
}
function onDown(e: PointerEvent) {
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
function onMove(e: PointerEvent) {
  if (dragging && !props.disabled) moveTo(e);
}
function onUp() {
  if (!dragging) return;
  dragging = false;
  commit();
}
function cancelDrag() {
  dragging = false;
}
function onKey(e: KeyboardEvent) {
  if (props.disabled) return;
  const next = stepSVFromKey(e.key, hsva.value, e.shiftKey);
  if (!next) return;
  e.preventDefault();
  controller.setSV(next.s, next.v);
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
function onRangeKeyUp(e: KeyboardEvent) {
  if (COMMIT_KEYS.has(e.key)) commit();
}
function onHexFocus() {
  hexFocused = true;
}
function onHex(e: Event) {
  const v = (e.target as HTMLInputElement).value;
  hexInput.value = v;
  if (controller.setColor(v)) push();
}
function onHexBlur() {
  hexFocused = false;
  hexInput.value = out(controller.snapshot);
}
function onHexEnter() {
  hexFocused = false;
  hexInput.value = out(controller.snapshot);
  commit();
}
function onRgb(ch: "r" | "g" | "b", e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  const n = { r: rgba.value.r, g: rgba.value.g, b: rgba.value.b, [ch]: parsed };
  controller.setRgb(n.r, n.g, n.b);
  push();
}
function onAlphaInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  controller.setAlpha(clamp(parsed, 0, 100) / 100);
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
  <div
    data-slot="color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    class="cp-root"
  >
    <div
      ref="area"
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
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="cancelDrag"
      @lostpointercapture="cancelDrag"
      @keydown="onKey"
    >
      <span
        data-slot="sv-thumb"
        class="cp-sv-thumb"
        :style="{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, background: snap.hex }"
      />
    </div>

    <input
      type="range"
      data-slot="hue-slider"
      aria-label="Hue"
      min="0"
      max="360"
      :disabled="disabled"
      :value="Math.round(hsva.h)"
      class="cp-range"
      style="background-image: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)"
      @input="onHue"
      @pointerup="commit"
      @keyup="onRangeKeyUp"
    />

    <div v-if="enableAlpha" data-slot="alpha-wrap" class="cp-alpha-wrap">
      <input
        type="range"
        data-slot="alpha-slider"
        aria-label="Alpha"
        min="0"
        max="100"
        :disabled="disabled"
        :value="Math.round(hsva.a * 100)"
        class="cp-range"
        :style="{ backgroundImage: alphaBg }"
        @input="onAlpha"
        @pointerup="commit"
        @keyup="onRangeKeyUp"
      />
    </div>

    <div data-slot="hex-row" class="cp-row">
      <button
        v-if="eyeDropper"
        type="button"
        data-slot="eyedropper"
        aria-label="Pick color from screen"
        :disabled="disabled"
        class="cp-icon-btn"
        @click="pick"
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m2 22 1-1h3l9-9" />
          <path d="M3 21v-3l9-9" />
          <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" />
        </svg>
      </button>
      <span data-slot="swatch" class="cp-swatch">
        <span class="cp-swatch-fill" :style="{ background: snap.rgbString }" />
      </span>
      <input
        data-slot="hex-input"
        aria-label="Hex"
        :value="hexInput"
        :disabled="disabled"
        spellcheck="false"
        class="cp-hex-input"
        @focus="onHexFocus"
        @input="onHex"
        @blur="onHexBlur"
        @keydown.enter="onHexEnter"
      />
    </div>

    <div data-slot="channels" :data-alpha="enableAlpha ? 'true' : undefined" class="cp-channels">
      <label v-for="ch in CHANNELS" :key="ch" class="cp-channel">
        <input
          type="number"
          :data-slot="`channel-${ch}`"
          :aria-label="CHANNEL_LABELS[ch]"
          min="0"
          max="255"
          :disabled="disabled"
          :value="rgba[ch]"
          class="cp-number-input"
          @input="onRgb(ch, $event)"
          @blur="commit"
        />
        {{ ch }}
      </label>
      <label v-if="enableAlpha" class="cp-channel">
        <input
          type="number"
          data-slot="channel-a"
          aria-label="Alpha percentage"
          min="0"
          max="100"
          :disabled="disabled"
          :value="Math.round(hsva.a * 100)"
          class="cp-number-input"
          @input="onAlphaInput"
          @blur="commit"
        />
        a%
      </label>
    </div>

    <div v-if="recentColors.length" data-slot="recent" class="cp-recent">
      <button
        v-for="c in recentColors"
        :key="c"
        type="button"
        data-slot="recent-swatch"
        :title="c"
        :disabled="disabled"
        :aria-label="`Use recent color ${c}`"
        class="cp-recent-btn"
        :style="{ background: c }"
        @click="useRecent(c)"
      />
    </div>
  </div>
</template>
