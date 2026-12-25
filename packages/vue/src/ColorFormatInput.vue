<script setup lang="ts">
import {
  type ColorFormat,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorSnapshot,
  clamp,
  getLabels,
  stepChannelFromKey,
} from "@blueheart0/color-picker-core";
import { computed, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    snapshot: ColorSnapshot;
    format?: ColorFormat;
    defaultFormat?: ColorFormat;
    allowFormatToggle?: boolean;
    enableAlpha?: boolean;
    disabled?: boolean;
    locale?: ColorPickerLocale;
    labels?: Partial<ColorPickerLabels>;
  }>(),
  {
    format: undefined,
    defaultFormat: "hex",
    allowFormatToggle: true,
    enableAlpha: false,
    disabled: false,
    locale: "en",
    labels: undefined,
  },
);

const emit = defineEmits<{
  "update:format": [format: ColorFormat];
  colorString: [input: string];
  rgbChange: [r: number, g: number, b: number];
  hslChange: [h: number, sPercent: number, lPercent: number];
  oklchChange: [lPercent: number, c: number, h: number];
  alphaChange: [alpha: number];
  commit: [];
}>();

const FORMAT_ORDER: readonly ColorFormat[] = ["hex", "rgb", "hsl", "oklch"];
const RGB_CHANNELS = ["r", "g", "b"] as const;
const rgbLabel = (ch: "r" | "g" | "b") => (ch === "r" ? l.value.red : ch === "g" ? l.value.green : l.value.blue);

const l = computed(() => getLabels(props.locale, props.labels));
const innerFormat = ref<ColorFormat>(props.defaultFormat);
const activeFormat = computed(() => props.format ?? innerFormat.value);
const formattedHex = computed(() => (props.enableAlpha ? props.snapshot.hexa : props.snapshot.hex));
const hexInput = ref(formattedHex.value);
let hexFocused = false;

watch(formattedHex, (next) => {
  if (!hexFocused) hexInput.value = next;
});

function cycleFormat() {
  const idx = FORMAT_ORDER.indexOf(activeFormat.value);
  const next = FORMAT_ORDER[(idx + 1) % FORMAT_ORDER.length];
  if (props.format === undefined) innerFormat.value = next;
  emit("update:format", next);
}

function onHexFocus() {
  hexFocused = true;
}

function onHexInput(e: Event) {
  const value = (e.target as HTMLInputElement).value;
  hexInput.value = value;
  emit("colorString", value);
}

function onHexBlur() {
  hexFocused = false;
  hexInput.value = formattedHex.value;
  emit("commit");
}

function onHexEnter() {
  hexFocused = false;
  hexInput.value = formattedHex.value;
  emit("commit");
}

function emitRgb(ch: "r" | "g" | "b", value: number) {
  const next = { r: props.snapshot.rgba.r, g: props.snapshot.rgba.g, b: props.snapshot.rgba.b, [ch]: value };
  emit("rgbChange", next.r, next.g, next.b);
}

function onRgbInput(ch: "r" | "g" | "b", e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  emitRgb(ch, parsed);
}

function onRgbKeyDown(ch: "r" | "g" | "b", e: KeyboardEvent) {
  const next = stepChannelFromKey(e.key, props.snapshot.rgba[ch], 0, 255, e.shiftKey, 1);
  if (next === null) return;
  e.preventDefault();
  emitRgb(ch, next);
  emit("commit");
}

function emitHsl(ch: "h" | "s" | "l", value: number) {
  const { h, s, l: lightness } = props.snapshot.hsla;
  if (ch === "h") emit("hslChange", value, s * 100, lightness * 100);
  else if (ch === "s") emit("hslChange", h, value, lightness * 100);
  else emit("hslChange", h, s * 100, value);
}

function onHslInput(ch: "h" | "s" | "l", e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  emitHsl(ch, parsed);
}

function onHslKeyDown(ch: "h" | "s" | "l", e: KeyboardEvent) {
  const current =
    ch === "h"
      ? Math.round(props.snapshot.hsla.h)
      : ch === "s"
        ? Math.round(props.snapshot.hsla.s * 100)
        : Math.round(props.snapshot.hsla.l * 100);
  const max = ch === "h" ? 360 : 100;
  const next = stepChannelFromKey(e.key, current, 0, max, e.shiftKey, 1);
  if (next === null) return;
  e.preventDefault();
  emitHsl(ch, next);
  emit("commit");
}

function emitOklch(ch: "l" | "c" | "h", value: number) {
  const { l: lightness, c, h } = props.snapshot.oklcha;
  if (ch === "l") emit("oklchChange", value, c, h);
  else if (ch === "c") emit("oklchChange", lightness * 100, value, h);
  else emit("oklchChange", lightness * 100, c, value);
}

function onOklchInput(ch: "l" | "c" | "h", e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  emitOklch(ch, parsed);
}

function onOklchKeyDown(ch: "l" | "c" | "h", e: KeyboardEvent) {
  const current =
    ch === "l"
      ? Math.round(props.snapshot.oklcha.l * 100)
      : ch === "c"
        ? Math.round(props.snapshot.oklcha.c * 1000) / 1000
        : Math.round(props.snapshot.oklcha.h);
  const max = ch === "l" ? 100 : ch === "c" ? 0.4 : 360;
  const baseStep = ch === "c" ? 0.01 : 1;
  const next = stepChannelFromKey(e.key, current, 0, max, e.shiftKey, baseStep);
  if (next === null) return;
  e.preventDefault();
  emitOklch(ch, ch === "c" ? Math.round(next * 1000) / 1000 : next);
  emit("commit");
}

function onAlphaInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  emit("alphaChange", clamp(parsed, 0, 100) / 100);
}

function onAlphaKeyDown(e: KeyboardEvent) {
  const current = Math.round(props.snapshot.hsva.a * 100);
  const next = stepChannelFromKey(e.key, current, 0, 100, e.shiftKey, 1);
  if (next === null) return;
  e.preventDefault();
  emit("alphaChange", clamp(next, 0, 100) / 100);
  emit("commit");
}
</script>

<template>
  <div data-slot="format-bar" :data-format="activeFormat" class="cp-format-bar">
    <div class="cp-format-fields">
      <label v-if="activeFormat === 'hex'" key="hex" class="cp-format-hex-wrap">
        <input
          data-slot="hex-input"
          :aria-label="l.hexValue"
          :value="hexInput"
          :disabled="disabled"
          spellcheck="false"
          class="cp-hex-input"
          @focus="onHexFocus"
          @input="onHexInput"
          @blur="onHexBlur"
          @keydown.enter="onHexEnter"
        />
        <span>hex</span>
      </label>

      <div
        v-else-if="activeFormat === 'rgb'"
        key="rgb"
        data-slot="channels"
        :data-alpha="enableAlpha ? 'true' : undefined"
        class="cp-channels"
      >
        <label v-for="ch in RGB_CHANNELS" :key="ch" class="cp-channel">
          <input
            type="number"
            :data-slot="`channel-${ch}`"
            :aria-label="rgbLabel(ch)"
            min="0"
            max="255"
            :disabled="disabled"
            :value="snapshot.rgba[ch]"
            class="cp-number-input"
            @input="onRgbInput(ch, $event)"
            @keydown="onRgbKeyDown(ch, $event)"
            @blur="emit('commit')"
          />
          <span>{{ ch }}</span>
        </label>
        <label v-if="enableAlpha" class="cp-channel">
          <input
            type="number"
            data-slot="channel-a"
            :aria-label="l.alphaPercentage"
            min="0"
            max="100"
            :disabled="disabled"
            :value="Math.round(snapshot.hsva.a * 100)"
            class="cp-number-input"
            @input="onAlphaInput"
            @keydown="onAlphaKeyDown"
            @blur="emit('commit')"
          />
          <span>a%</span>
        </label>
      </div>

      <div
        v-else-if="activeFormat === 'hsl'"
        key="hsl"
        data-slot="channels"
        :data-alpha="enableAlpha ? 'true' : undefined"
        class="cp-channels"
      >
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-h"
            :aria-label="l.hueChannel"
            min="0"
            max="360"
            :disabled="disabled"
            :value="Math.round(snapshot.hsla.h)"
            class="cp-number-input"
            @input="onHslInput('h', $event)"
            @keydown="onHslKeyDown('h', $event)"
            @blur="emit('commit')"
          />
          <span>h</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-s"
            :aria-label="l.saturationPercentage"
            min="0"
            max="100"
            :disabled="disabled"
            :value="Math.round(snapshot.hsla.s * 100)"
            class="cp-number-input"
            @input="onHslInput('s', $event)"
            @keydown="onHslKeyDown('s', $event)"
            @blur="emit('commit')"
          />
          <span>s%</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-l"
            :aria-label="l.lightnessPercentage"
            min="0"
            max="100"
            :disabled="disabled"
            :value="Math.round(snapshot.hsla.l * 100)"
            class="cp-number-input"
            @input="onHslInput('l', $event)"
            @keydown="onHslKeyDown('l', $event)"
            @blur="emit('commit')"
          />
          <span>l%</span>
        </label>
        <label v-if="enableAlpha" class="cp-channel">
          <input
            type="number"
            data-slot="channel-a"
            :aria-label="l.alphaPercentage"
            min="0"
            max="100"
            :disabled="disabled"
            :value="Math.round(snapshot.hsva.a * 100)"
            class="cp-number-input"
            @input="onAlphaInput"
            @keydown="onAlphaKeyDown"
            @blur="emit('commit')"
          />
          <span>a%</span>
        </label>
      </div>

      <div
        v-else
        key="oklch"
        data-slot="channels"
        :data-alpha="enableAlpha ? 'true' : undefined"
        class="cp-channels"
      >
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-l"
            :aria-label="l.oklchLightnessPercentage"
            min="0"
            max="100"
            step="1"
            :disabled="disabled"
            :value="Math.round(snapshot.oklcha.l * 100)"
            class="cp-number-input"
            @input="onOklchInput('l', $event)"
            @keydown="onOklchKeyDown('l', $event)"
            @blur="emit('commit')"
          />
          <span>l%</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-c"
            :aria-label="l.oklchChroma"
            min="0"
            max="0.4"
            step="0.01"
            :disabled="disabled"
            :value="Math.round(snapshot.oklcha.c * 1000) / 1000"
            class="cp-number-input"
            @input="onOklchInput('c', $event)"
            @keydown="onOklchKeyDown('c', $event)"
            @blur="emit('commit')"
          />
          <span>c</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-h"
            :aria-label="l.oklchHue"
            min="0"
            max="360"
            step="1"
            :disabled="disabled"
            :value="Math.round(snapshot.oklcha.h)"
            class="cp-number-input"
            @input="onOklchInput('h', $event)"
            @keydown="onOklchKeyDown('h', $event)"
            @blur="emit('commit')"
          />
          <span>h</span>
        </label>
        <label v-if="enableAlpha" class="cp-channel">
          <input
            type="number"
            data-slot="channel-a"
            :aria-label="l.alphaPercentage"
            min="0"
            max="100"
            :disabled="disabled"
            :value="Math.round(snapshot.hsva.a * 100)"
            class="cp-number-input"
            @input="onAlphaInput"
            @keydown="onAlphaKeyDown"
            @blur="emit('commit')"
          />
          <span>a%</span>
        </label>
      </div>
    </div>

    <button
      v-if="allowFormatToggle"
      type="button"
      data-slot="format-toggle"
      :aria-label="l.formatToggle"
      :title="`${l.formatToggle} (HEX / RGB / HSL / OKLCH)`"
      :disabled="disabled"
      class="cp-format-toggle"
      @click="cycleFormat"
    >
      <svg
        aria-hidden="true"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="m7 15 5 5 5-5" />
        <path d="m7 9 5-5 5 5" />
      </svg>
    </button>
  </div>
</template>
