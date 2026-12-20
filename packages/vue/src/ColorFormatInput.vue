<script setup lang="ts">
import { type ColorFormat, type ColorSnapshot, clamp } from "@blueheart0/color-picker-core";
import { computed, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    snapshot: ColorSnapshot;
    format?: ColorFormat;
    defaultFormat?: ColorFormat;
    allowFormatToggle?: boolean;
    enableAlpha?: boolean;
    disabled?: boolean;
  }>(),
  {
    format: undefined,
    defaultFormat: "hex",
    allowFormatToggle: true,
    enableAlpha: false,
    disabled: false,
  },
);

const emit = defineEmits<{
  "update:format": [format: ColorFormat];
  colorString: [input: string];
  rgbChange: [r: number, g: number, b: number];
  hslChange: [h: number, sPercent: number, lPercent: number];
  alphaChange: [alpha: number];
  commit: [];
}>();

const FORMAT_ORDER: readonly ColorFormat[] = ["hex", "rgb", "hsl"];
const RGB_CHANNELS = ["r", "g", "b"] as const;
const RGB_LABELS = { r: "Red", g: "Green", b: "Blue" } as const;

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

function onRgbInput(ch: "r" | "g" | "b", e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  const next = { r: props.snapshot.rgba.r, g: props.snapshot.rgba.g, b: props.snapshot.rgba.b, [ch]: parsed };
  emit("rgbChange", next.r, next.g, next.b);
}

function onHslInput(ch: "h" | "s" | "l", e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  const { h, s, l } = props.snapshot.hsla;
  if (ch === "h") emit("hslChange", parsed, s * 100, l * 100);
  else if (ch === "s") emit("hslChange", h, parsed, l * 100);
  else emit("hslChange", h, s * 100, parsed);
}

function onAlphaInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  emit("alphaChange", clamp(parsed, 0, 100) / 100);
}
</script>

<template>
  <div data-slot="format-bar" :data-format="activeFormat" class="cp-format-bar">
    <div class="cp-format-fields">
      <label v-if="activeFormat === 'hex'" class="cp-format-hex-wrap">
        <input
          data-slot="hex-input"
          aria-label="Hex"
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
        data-slot="channels"
        :data-alpha="enableAlpha ? 'true' : undefined"
        class="cp-channels"
      >
        <label v-for="ch in RGB_CHANNELS" :key="ch" class="cp-channel">
          <input
            type="number"
            :data-slot="`channel-${ch}`"
            :aria-label="RGB_LABELS[ch]"
            min="0"
            max="255"
            :disabled="disabled"
            :value="snapshot.rgba[ch]"
            class="cp-number-input"
            @input="onRgbInput(ch, $event)"
            @blur="emit('commit')"
          />
          <span>{{ ch }}</span>
        </label>
        <label v-if="enableAlpha" class="cp-channel">
          <input
            type="number"
            data-slot="channel-a"
            aria-label="Alpha percentage"
            min="0"
            max="100"
            :disabled="disabled"
            :value="Math.round(snapshot.hsva.a * 100)"
            class="cp-number-input"
            @input="onAlphaInput"
            @blur="emit('commit')"
          />
          <span>a%</span>
        </label>
      </div>

      <div
        v-else
        data-slot="channels"
        :data-alpha="enableAlpha ? 'true' : undefined"
        class="cp-channels"
      >
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-h"
            aria-label="Hue"
            min="0"
            max="360"
            :disabled="disabled"
            :value="Math.round(snapshot.hsla.h)"
            class="cp-number-input"
            @input="onHslInput('h', $event)"
            @blur="emit('commit')"
          />
          <span>h</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-s"
            aria-label="Saturation percentage"
            min="0"
            max="100"
            :disabled="disabled"
            :value="Math.round(snapshot.hsla.s * 100)"
            class="cp-number-input"
            @input="onHslInput('s', $event)"
            @blur="emit('commit')"
          />
          <span>s%</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-l"
            aria-label="Lightness percentage"
            min="0"
            max="100"
            :disabled="disabled"
            :value="Math.round(snapshot.hsla.l * 100)"
            class="cp-number-input"
            @input="onHslInput('l', $event)"
            @blur="emit('commit')"
          />
          <span>l%</span>
        </label>
        <label v-if="enableAlpha" class="cp-channel">
          <input
            type="number"
            data-slot="channel-a"
            aria-label="Alpha percentage"
            min="0"
            max="100"
            :disabled="disabled"
            :value="Math.round(snapshot.hsva.a * 100)"
            class="cp-number-input"
            @input="onAlphaInput"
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
      aria-label="Switch color format"
      title="Switch color format (HEX / RGB / HSL)"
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
