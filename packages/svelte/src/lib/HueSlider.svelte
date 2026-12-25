<script lang="ts">
import { type ColorPickerLabels, type ColorPickerLocale, getLabels } from "@blueheart0/color-picker-core";
import { createEventDispatcher } from "svelte";

export let hue: number;
export let disabled = false;
export let locale: ColorPickerLocale = "en";
export let labels: Partial<ColorPickerLabels> | undefined = undefined;
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  change: number;
  commit: undefined;
}>();

const commitKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);

$: text = getLabels(locale, labels);
$: pure = `hsl(${hue} 100% 50%)`;

function onInput(e: Event) {
  dispatch("change", Number((e.target as HTMLInputElement).value));
}

function onPointerUp() {
  dispatch("commit");
}

function onKeyUp(e: KeyboardEvent) {
  if (commitKeys.has(e.key)) dispatch("commit");
}
</script>

<input
  type="range"
  data-slot="hue-slider"
  aria-label={text.hueSlider}
  aria-valuetext={`${Math.round(hue)}°`}
  min="0"
  max="360"
  {disabled}
  value={Math.round(hue)}
  class="cp-range cp-range-hue {className}"
  style="--cp-thumb-color: {pure}"
  on:input={onInput}
  on:pointerup={onPointerUp}
  on:keyup={onKeyUp}
/>
