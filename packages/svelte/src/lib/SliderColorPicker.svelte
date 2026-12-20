<script lang="ts">
import {
  ColorController,
  type ColorPickerTheme,
  type ColorSnapshot,
  getContrastColor,
  getSliderSwatches,
  isSameColor,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy } from "svelte";
import HueSlider from "./HueSlider.svelte";

export let value = "#3B82F6";
export let disabled = false;
export let theme: ColorPickerTheme = "neutral";
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{ change: string }>();

const controller = new ColorController(value);
let snap: ColorSnapshot = controller.snapshot;
let emitted = snap.hex;

const off = controller.subscribe((s) => {
  snap = s;
});

onDestroy(off);

$: if (value.toUpperCase() !== emitted.toUpperCase()) controller.setColor(value);
$: swatches = getSliderSwatches(snap.hsva.h);

function emit() {
  emitted = controller.snapshot.hex;
  value = emitted;
  dispatch("change", emitted);
}
</script>

<div
  data-slot="slider-color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  class="cp-root cp-slider-picker {className}"
>
  <HueSlider
    hue={snap.hsva.h}
    {disabled}
    on:change={(e) => {
      controller.setHue(e.detail);
      emit();
    }}
    on:commit={emit}
  />
  <div class="cp-slider-strip">
    {#each swatches as chip (chip.hex)}
      {@const active = isSameColor(chip.hex, snap.hex)}
      <button
        type="button"
        data-slot="strip-swatch"
        data-active={active ? "true" : undefined}
        aria-label="Select shade {chip.hex}"
        aria-pressed={active}
        title={chip.hex}
        {disabled}
        class="cp-strip-swatch"
        style:background={chip.hex}
        on:click={() => {
          controller.setSV(chip.s, chip.v);
          emit();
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
