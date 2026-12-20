<script lang="ts">
import {
  CIRCLE_PALETTE,
  ColorController,
  type ColorPickerTheme,
  type ColorSnapshot,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy } from "svelte";
import SwatchGrid from "./SwatchGrid.svelte";

export let value = "#3B82F6";
export let colors: readonly string[] = CIRCLE_PALETTE;
export let columns = 7;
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

function emit() {
  emitted = controller.snapshot.hex;
  value = emitted;
  dispatch("change", emitted);
}
</script>

<div
  data-slot="circle-color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  class="cp-root cp-circle {className}"
>
  <SwatchGrid
    {colors}
    value={snap.hex}
    {columns}
    variant="circle"
    {disabled}
    on:select={(e) => {
      controller.setColor(e.detail);
      emit();
    }}
  />
</div>
