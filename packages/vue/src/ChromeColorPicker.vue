<script setup lang="ts">
import { type ColorFormat, type ColorPickerTheme, pickWithEyeDropper } from "@blueheart0/color-picker-core";
import AlphaSlider from "./AlphaSlider.vue";
import ColorArea from "./ColorArea.vue";
import ColorFormatInput from "./ColorFormatInput.vue";
import ColorSwatch from "./ColorSwatch.vue";
import HueSlider from "./HueSlider.vue";
import { useColorController } from "./useColorController";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    enableAlpha?: boolean;
    defaultFormat?: ColorFormat;
    disabled?: boolean;
    theme?: ColorPickerTheme;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#336699",
    enableAlpha: true,
    defaultFormat: "hex",
    disabled: false,
    theme: "neutral",
  },
);

const emit = defineEmits<{
  "update:modelValue": [hex: string];
  change: [hex: string];
}>();

const { controller, snap, eyeDropper, emitColor } = useColorController({
  modelValue: () => props.modelValue,
  defaultValue: () => props.defaultValue,
  enableAlpha: () => props.enableAlpha,
  onEmit: (hex) => {
    emit("update:modelValue", hex);
    emit("change", hex);
  },
});

async function pick() {
  const picked = await pickWithEyeDropper();
  if (picked && controller.setColor(picked)) emitColor();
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
</script>

<template>
  <div
    data-slot="chrome-color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    class="cp-root cp-chrome"
  >
    <ColorArea
      :hsva="snap.hsva"
      :hex="snap.hex"
      :disabled="disabled"
      @change="onSVChange"
      @commit="emitColor"
    />

    <div class="cp-chrome-body">
      <div class="cp-chrome-controls">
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
        <ColorSwatch :color="snap.rgbString" circle />
        <div class="cp-slider-stack">
          <HueSlider
            :hue="snap.hsva.h"
            :disabled="disabled"
            @change="onHueChange"
            @commit="emitColor"
          />
          <AlphaSlider
            v-if="enableAlpha"
            :alpha="snap.hsva.a"
            :rgba="snap.rgba"
            :rgb-string="snap.rgbString"
            :disabled="disabled"
            @change="onAlphaChange"
            @commit="emitColor"
          />
        </div>
      </div>

      <ColorFormatInput
        :snapshot="snap"
        :default-format="defaultFormat"
        allow-format-toggle
        :enable-alpha="enableAlpha"
        :disabled="disabled"
        @color-string="onColorString"
        @rgb-change="onRgbChange"
        @hsl-change="onHslChange"
        @alpha-change="onAlphaChange"
        @commit="emitColor"
      />
    </div>
  </div>
</template>
