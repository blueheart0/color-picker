<script lang="ts">
import { createEventDispatcher } from "svelte";

export let hue: number;
export let disabled = false;
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  change: number;
  commit: undefined;
}>();

const commitKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);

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
  aria-label="Hue"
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
