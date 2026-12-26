<script lang="ts">
import {
  ColorController,
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorSnapshot,
  formatSnapshot,
  getLocaleDirection,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy } from "svelte";
import AlphaSlider from "./AlphaSlider.svelte";
import ColorArea from "./ColorArea.svelte";
import ColorFormatInput from "./ColorFormatInput.svelte";
import ColorWheel from "./ColorWheel.svelte";
import ContrastBadge from "./ContrastBadge.svelte";

export let value = "#336699";
export let enableAlpha = false;
export let defaultFormat: ColorFormat = "hex";
export let outputFormat: ColorFormat = "hex";
export let disabled = false;
export let theme: ColorPickerTheme = "neutral";
export let locale: ColorPickerLocale = "en";
export let dir: ColorPickerDirection | undefined = undefined;
export let labels: Partial<ColorPickerLabels> | undefined = undefined;
export let contrastAgainst: string | undefined = undefined;
export let onChangeEnd: ((value: string, snapshot?: ColorSnapshot) => void) | undefined = undefined;
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  change: string;
  changeEnd: string;
}>();

const controller = new ColorController(value);
let snap: ColorSnapshot = controller.snapshot;

$: resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);

const out = (s: ColorSnapshot) => formatSnapshot(s, outputFormat, enableAlpha);
let emitted = out(snap);

const off = controller.subscribe((s) => {
  snap = s;
});

onDestroy(off);

$: if (value.toUpperCase() !== emitted.toUpperCase()) controller.setColor(value);

function emit() {
  emitted = out(controller.snapshot);
  value = emitted;
  dispatch("change", emitted);
}

function commit() {
  emit();
  onChangeEnd?.(emitted, snap);
  dispatch("changeEnd", emitted);
}
</script>

<div
  data-slot="wheel-color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  dir={resolvedDir}
  class="cp-root cp-wheel-picker {className}"
>
  <ColorWheel
    hue={snap.hsva.h}
    {disabled}
    {locale}
    {labels}
    on:change={(e) => {
      controller.setHue(e.detail);
      emit();
    }}
    on:commit={commit}
  >
    <ColorArea
      hsva={snap.hsva}
      hex={snap.hex}
      {disabled}
      {locale}
      {labels}
      on:change={(e) => {
        controller.setSV(e.detail.s, e.detail.v);
        emit();
      }}
      on:commit={commit}
    />
  </ColorWheel>

  {#if enableAlpha}
    <AlphaSlider
      alpha={snap.hsva.a}
      rgba={snap.rgba}
      rgbString={snap.rgbString}
      {disabled}
      {locale}
      {labels}
      on:change={(e) => {
        controller.setAlpha(e.detail);
        emit();
      }}
      on:commit={commit}
    />
  {/if}

  <ColorFormatInput
    snapshot={snap}
    {defaultFormat}
    allowFormatToggle
    {enableAlpha}
    {disabled}
    {locale}
    {labels}
    on:colorString={(e) => {
      if (controller.setColor(e.detail)) emit();
    }}
    on:rgbChange={(e) => {
      controller.setRgb(e.detail.r, e.detail.g, e.detail.b);
      emit();
    }}
    on:hslChange={(e) => {
      controller.setHsl(e.detail.h, e.detail.s, e.detail.l);
      emit();
    }}
    on:oklchChange={(e) => {
      controller.setOklch(e.detail.l, e.detail.c, e.detail.h);
      emit();
    }}
    on:alphaChange={(e) => {
      controller.setAlpha(e.detail);
      emit();
    }}
    on:commit={commit}
  />

  {#if contrastAgainst}
    <ContrastBadge foreground={snap.hex} background={contrastAgainst} {locale} {labels} />
  {/if}
</div>
