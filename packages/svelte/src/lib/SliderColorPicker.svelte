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
  getContrastColor,
  getLabels,
  getLocaleDirection,
  getSliderSwatches,
  isSameColor,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy } from "svelte";
import HueSlider from "./HueSlider.svelte";

export let value = "#3B82F6";
export let outputFormat: ColorFormat = "hex";
export let disabled = false;
export let theme: ColorPickerTheme = "neutral";
export let locale: ColorPickerLocale = "en";
export let dir: ColorPickerDirection | undefined = undefined;
export let labels: Partial<ColorPickerLabels> | undefined = undefined;
export let onChangeEnd: ((value: string, snapshot?: ColorSnapshot) => void) | undefined = undefined;
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  change: string;
  changeEnd: string;
}>();

const controller = new ColorController(value);
let snap: ColorSnapshot = controller.snapshot;
const out = (s: ColorSnapshot) => formatSnapshot(s, outputFormat, false);
let emitted = out(snap);

const off = controller.subscribe((s) => {
  snap = s;
});

onDestroy(off);

$: text = getLabels(locale, labels);
$: resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);
$: if (value.toUpperCase() !== emitted.toUpperCase()) controller.setColor(value);
$: swatches = getSliderSwatches(snap.hsva.h);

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
  data-slot="slider-color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  dir={resolvedDir}
  class="cp-root cp-slider-picker {className}"
>
  <HueSlider
    hue={snap.hsva.h}
    {disabled}
    {locale}
    {labels}
    on:change={(e) => {
      controller.setHue(e.detail);
      emit();
    }}
    on:commit={commit}
  />
  <div class="cp-slider-strip" role="group" aria-label={text.colorSwatches}>
    {#each swatches as chip (chip.hex)}
      {@const active = isSameColor(chip.hex, snap.hex)}
      <button
        type="button"
        data-slot="strip-swatch"
        data-active={active ? "true" : undefined}
        aria-label={text.selectColor(chip.hex)}
        aria-pressed={active}
        title={chip.hex}
        {disabled}
        class="cp-strip-swatch"
        style:background-color={toSafeCssColor(chip.hex)}
        on:click={() => {
          controller.setSV(chip.s, chip.v);
          commit();
        }}
      >
        {#if active}
          <svg
            aria-hidden="true"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke={getContrastColor(chip.hex)}
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        {/if}
      </button>
    {/each}
  </div>
</div>
