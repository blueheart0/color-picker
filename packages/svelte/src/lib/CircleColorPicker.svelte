<script lang="ts">
import {
  CIRCLE_PALETTE,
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
import SwatchGrid from "./SwatchGrid.svelte";

export let value = "#3B82F6";
export let colors: readonly string[] = CIRCLE_PALETTE;
export let columns = 7;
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

$: resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);
$: if (value.toUpperCase() !== emitted.toUpperCase()) controller.setColor(value);

function commit() {
  emitted = out(controller.snapshot);
  value = emitted;
  dispatch("change", emitted);
  onChangeEnd?.(emitted, snap);
  dispatch("changeEnd", emitted);
}
</script>

<div
  data-slot="circle-color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  dir={resolvedDir}
  class="cp-root cp-circle {className}"
>
  <SwatchGrid
    {colors}
    value={snap.hex}
    {columns}
    variant="circle"
    {disabled}
    {locale}
    {labels}
    on:select={(e) => {
      controller.setColor(e.detail);
      commit();
    }}
  />
</div>
