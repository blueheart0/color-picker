<script lang="ts">
import {
  COMPACT_PALETTE,
  ColorController,
  type ColorPickerTheme,
  type ColorSnapshot,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy } from "svelte";
import ColorSwatch from "./ColorSwatch.svelte";
import SwatchGrid from "./SwatchGrid.svelte";

export let value = "#3B82F6";
export let colors: readonly string[] = COMPACT_PALETTE;
export let disabled = false;
export let theme: ColorPickerTheme = "neutral";
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{ change: string }>();

const controller = new ColorController(value);
let snap: ColorSnapshot = controller.snapshot;
let emitted = snap.hex;
let hexInput = snap.hex;
let hexFocused = false;

const off = controller.subscribe((s) => {
  snap = s;
  if (!hexFocused) hexInput = s.hex;
});

onDestroy(off);

$: if (value.toUpperCase() !== emitted.toUpperCase()) controller.setColor(value);
$: if (!hexFocused) hexInput = snap.hex;

function emit() {
  emitted = controller.snapshot.hex;
  value = emitted;
  dispatch("change", emitted);
}

function onHexFocus() {
  hexFocused = true;
}

function onHexInput(e: Event) {
  const v = (e.target as HTMLInputElement).value;
  hexInput = v;
  if (controller.setColor(v)) emit();
}

function onHexBlur() {
  hexFocused = false;
  hexInput = controller.snapshot.hex;
}

function onHexKeyDown(e: KeyboardEvent) {
  if (e.key === "Enter") {
    hexFocused = false;
    hexInput = controller.snapshot.hex;
    emit();
  }
}
</script>

<div
  data-slot="compact-color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  class="cp-root cp-compact {className}"
>
  <SwatchGrid
    {colors}
    value={snap.hex}
    columns={12}
    variant="square"
    {disabled}
    on:select={(e) => {
      controller.setColor(e.detail);
      emit();
    }}
  />
  <div class="cp-compact-footer">
    <ColorSwatch color={snap.hex} />
    <input
      data-slot="hex-input"
      aria-label="Hex"
      value={hexInput}
      {disabled}
      spellcheck="false"
      class="cp-hex-input"
      on:focus={onHexFocus}
      on:input={onHexInput}
      on:blur={onHexBlur}
      on:keydown={onHexKeyDown}
    />
  </div>
</div>
