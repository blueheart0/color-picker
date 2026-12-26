<script lang="ts">
import {
  COMPACT_PALETTE,
  ColorController,
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorSnapshot,
  formatSnapshot,
  getLabels,
  getLocaleDirection,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy } from "svelte";
import ColorSwatch from "./ColorSwatch.svelte";
import SwatchGrid from "./SwatchGrid.svelte";

export let value = "#3B82F6";
export let colors: readonly string[] = COMPACT_PALETTE;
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
let hexInput = snap.hex;
let hexFocused = false;

$: text = getLabels(locale, labels);
$: resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);

const off = controller.subscribe((s) => {
  snap = s;
  if (!hexFocused) hexInput = s.hex;
});

onDestroy(off);

$: if (value.toUpperCase() !== emitted.toUpperCase()) controller.setColor(value);
$: if (!hexFocused) hexInput = snap.hex;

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
    commit();
  }
}
</script>

<div
  data-slot="compact-color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  dir={resolvedDir}
  class="cp-root cp-compact {className}"
>
  <SwatchGrid
    {colors}
    value={snap.hex}
    columns={12}
    variant="square"
    {disabled}
    {locale}
    {labels}
    on:select={(e) => {
      controller.setColor(e.detail);
      commit();
    }}
  />
  <div class="cp-compact-footer">
    <ColorSwatch color={snap.hex} />
    <input
      data-slot="hex-input"
      aria-label={text.hexValue}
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
