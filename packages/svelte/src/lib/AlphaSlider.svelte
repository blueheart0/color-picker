<script lang="ts">
import type { Rgba } from "@blueheart0/color-picker-core";
import { createEventDispatcher } from "svelte";

export let alpha: number;
export let rgba: Rgba;
export let rgbString: string;
export let disabled = false;
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  change: number;
  commit: undefined;
}>();

const commitKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);

$: alphaBg = `linear-gradient(to right,transparent,rgb(${rgba.r} ${rgba.g} ${rgba.b}))`;

function onInput(e: Event) {
  dispatch("change", Number((e.target as HTMLInputElement).value) / 100);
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
  data-slot="alpha-slider"
  aria-label="Alpha"
  min="0"
  max="100"
  {disabled}
  value={Math.round(alpha * 100)}
  class="cp-range cp-range-alpha {className}"
  style="--cp-alpha-gradient: {alphaBg}; --cp-thumb-color: {rgbString}"
  on:input={onInput}
  on:pointerup={onPointerUp}
  on:keyup={onKeyUp}
/>
