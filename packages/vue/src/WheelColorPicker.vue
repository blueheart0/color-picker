<script setup lang="ts">
import {
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorSnapshot,
  getLocaleDirection,
} from "@blueheart0/color-picker-core";
import { computed } from "vue";
import AlphaSlider from "./AlphaSlider.vue";
import ColorArea from "./ColorArea.vue";
import ColorFormatInput from "./ColorFormatInput.vue";
import ColorWheel from "./ColorWheel.vue";
import ContrastBadge from "./ContrastBadge.vue";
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
    enableAlpha: false,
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

const resolvedDir = computed(() => props.dir ?? (getLocaleDirection(props.locale) === "rtl" ? "rtl" : undefined));

const { controller, snap, emitColor, commitColor } = useColorController({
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

function onHueChange(h: number) {
  controller.setHue(h);
  emitColor();
}

function onSVChange(s: number, v: number) {
  controller.setSV(s, v);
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
    data-slot="wheel-color-picker"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    :dir="resolvedDir"
    class="cp-root cp-wheel-picker"
  >
    <ColorWheel
      :hue="snap.hsva.h"
      :disabled="disabled"
      :locale="locale"
      :labels="labels"
      @change="onHueChange"
      @commit="commitColor"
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
    </ColorWheel>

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
</template>
