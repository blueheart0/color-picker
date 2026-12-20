<script lang="ts">
import {
  ColorController,
  type ColorFormat,
  type ColorPickerTheme,
  type ColorSnapshot,
  isEyeDropperSupported,
  pickWithEyeDropper,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy, onMount } from "svelte";
import AlphaSlider from "./AlphaSlider.svelte";
import ColorArea from "./ColorArea.svelte";
import ColorFormatInput from "./ColorFormatInput.svelte";
import ColorSwatch from "./ColorSwatch.svelte";
import HueSlider from "./HueSlider.svelte";

export let value = "#336699";
export let enableAlpha = true;
export let defaultFormat: ColorFormat = "hex";
export let disabled = false;
export let theme: ColorPickerTheme = "neutral";
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{ change: string }>();

const controller = new ColorController(value);
let snap: ColorSnapshot = controller.snapshot;
let eyeDropper = false;

const out = (s: ColorSnapshot) => (enableAlpha ? s.hexa : s.hex);
let emitted = out(snap);

const off = controller.subscribe((s) => {
  snap = s;
});

onMount(() => {
  eyeDropper = isEyeDropperSupported();
});

onDestroy(off);

$: if (value.toUpperCase() !== emitted.toUpperCase()) controller.setColor(value);

function emit() {
  emitted = out(controller.snapshot);
  value = emitted;
  dispatch("change", emitted);
}

async function pick() {
  const picked = await pickWithEyeDropper();
  if (picked && controller.setColor(picked)) emit();
}
</script>

<div
  data-slot="chrome-color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  class="cp-root cp-chrome {className}"
>
  <ColorArea
    hsva={snap.hsva}
    hex={snap.hex}
    {disabled}
    on:change={(e) => {
      controller.setSV(e.detail.s, e.detail.v);
      emit();
    }}
    on:commit={emit}
  />

  <div class="cp-chrome-body">
    <div class="cp-chrome-controls">
      {#if eyeDropper}
        <button
          type="button"
          data-slot="eyedropper"
          aria-label="Pick color from screen"
          {disabled}
          class="cp-icon-btn"
          on:click={pick}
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
      {/if}
      <ColorSwatch color={snap.rgbString} circle />
      <div class="cp-slider-stack">
        <HueSlider
          hue={snap.hsva.h}
          {disabled}
          on:change={(e) => {
            controller.setHue(e.detail);
            emit();
          }}
          on:commit={emit}
        />
        {#if enableAlpha}
          <AlphaSlider
            alpha={snap.hsva.a}
            rgba={snap.rgba}
            rgbString={snap.rgbString}
            {disabled}
            on:change={(e) => {
              controller.setAlpha(e.detail);
              emit();
            }}
            on:commit={emit}
          />
        {/if}
      </div>
    </div>

    <ColorFormatInput
      snapshot={snap}
      {defaultFormat}
      allowFormatToggle
      {enableAlpha}
      {disabled}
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
      on:alphaChange={(e) => {
        controller.setAlpha(e.detail);
        emit();
      }}
      on:commit={emit}
    />
  </div>
</div>
