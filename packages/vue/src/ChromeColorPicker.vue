<script setup lang="ts">
import {
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorSnapshot,
  getLabels,
  getLocaleDirection,
  pickWithEyeDropper,
} from "@blueheart0/color-picker-core";
import { computed } from "vue";
import AlphaSlider from "./AlphaSlider.vue";
import ColorArea from "./ColorArea.vue";
import ColorFormatInput from "./ColorFormatInput.vue";
import ColorSwatch from "./ColorSwatch.vue";
import ContrastBadge from "./ContrastBadge.vue";
import HueSlider from "./HueSlider.vue";
import { useColorController } from "./useColorController";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    enableAlpha?: boolean;
    defaultFormat?: ColorFormat;
    outputFormat?: ColorFormat;
    disabled?: boolean;
    theme?: ColorPickerTheme;
    locale?: ColorPickerLocale;
    dir?: ColorPickerDirection;
    labels?: Partial<ColorPickerLabels>;
    contrastAgainst?: string;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#336699",
    enableAlpha: true,
    defaultFormat: "hex",
    outputFormat: "hex",
    disabled: false,
    theme: "neutral",
    locale: "en",
    dir: undefined,
    labels: undefined,
    contrastAgainst: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  change: [value: string];
  changeEnd: [value: string, snapshot: ColorSnapshot];
}>();

const l = computed(() => getLabels(props.locale, props.labels));
const resolvedDir = computed(() => props.dir ?? (getLocaleDirection(props.locale) === "rtl" ? "rtl" : undefined));

const { controller, snap, eyeDropper, emitColor, commitColor } = useColorController({
  modelValue: () => props.modelValue,
  defaultValue: () => props.defaultValue,
  enableAlpha: () => props.enableAlpha,
  outputFormat: () => props.outputFormat,
  onEmit: (value) => {
    emit("update:modelValue", value);
    emit("change", value);
  },
  onChangeEnd: (value, snapshot) => {
    emit("changeEnd", value, snapshot);
  },
});

async function pick() {
  const picked = await pickWithEyeDropper();
  if (picked && controller.setColor(picked)) commitColor();
}

function onSVChange(s: number, v: number) {
  controller.setSV(s, v);
  emitColor();
}

function onHueChange(h: number) {
  controller.setHue(h);
  emitColor();
}

function onAlphaChange(a: number) {
  controller.setAlpha(a);
  emitColor();
}

function onColorString(input: string) {
  if (controller.setColor(input)) emitColor();
}

function onRgbChange(r: number, g: number, b: number) {
  controller.setRgb(r, g, b);
  emitColor();
}

function onHslChange(h: number, s: number, l: number) {
  controller.setHsl(h, s, l);
  emitColor();
}

function onOklchChange(l: number, c: number, h: number) {
  controller.setOklch(l, c, h);
  emitColor();
}
</script>

<template>
  <div
    data-slot="chrome-color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    :dir="resolvedDir"
    class="cp-root cp-chrome"
  >
    <ColorArea
      :hsva="snap.hsva"
      :hex="snap.hex"
      :disabled="disabled"
      :locale="locale"
      :labels="labels"
      @change="onSVChange"
      @commit="commitColor"
    />

    <div class="cp-chrome-body">
      <div class="cp-chrome-controls">
        <button
          v-if="eyeDropper"
          type="button"
          data-slot="eyedropper"
          :aria-label="l.eyedropper"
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
        <ColorSwatch :color="snap.rgbString" circle />
        <div class="cp-slider-stack">
          <HueSlider
            :hue="snap.hsva.h"
            :disabled="disabled"
            :locale="locale"
            :labels="labels"
            @change="onHueChange"
            @commit="commitColor"
          />
          <AlphaSlider
            v-if="enableAlpha"
            :alpha="snap.hsva.a"
            :rgba="snap.rgba"
            :rgb-string="snap.rgbString"
            :disabled="disabled"
            :locale="locale"
            :labels="labels"
            @change="onAlphaChange"
            @commit="commitColor"
          />
        </div>
      </div>

      <ColorFormatInput
        :snapshot="snap"
        :default-format="defaultFormat"
        allow-format-toggle
        :enable-alpha="enableAlpha"
        :disabled="disabled"
        :locale="locale"
        :labels="labels"
        @color-string="onColorString"
        @rgb-change="onRgbChange"
        @hsl-change="onHslChange"
        @oklch-change="onOklchChange"
        @alpha-change="onAlphaChange"
        @commit="commitColor"
      />

      <ContrastBadge
        v-if="contrastAgainst"
        :foreground="snap.hex"
        :background="contrastAgainst"
        :locale="locale"
        :labels="labels"
      />
    </div>
  </div>
</template>
