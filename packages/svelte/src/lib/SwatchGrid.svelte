<script lang="ts">
import {
  type ColorPickerLabels,
  type ColorPickerLocale,
  getContrastColor,
  getLabels,
  isSameColor,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher } from "svelte";

export let colors: readonly string[];
export let value = "";
export let columns: number | undefined = undefined;
export let variant: "square" | "circle" = "square";
export let disabled = false;
export let locale: ColorPickerLocale = "en";
export let labels: Partial<ColorPickerLabels> | undefined = undefined;
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  select: string;
}>();

$: text = getLabels(locale, labels);
$: cols = columns ?? (variant === "circle" ? 7 : 12);
</script>

<div
  data-slot="swatch-grid"
  data-variant={variant}
  role="group"
  aria-label={text.colorSwatches}
  class="cp-swatch-grid {className}"
  style="--cp-cols: {cols}"
>
  {#each colors as c (c)}
    {@const active = isSameColor(c, value)}
    <button
      type="button"
      data-slot="swatch-item"
      data-active={active ? "true" : undefined}
      aria-label={text.selectColor(c)}
      aria-pressed={active}
      title={c}
      {disabled}
      class={variant === "circle" ? "cp-circle-swatch" : "cp-grid-swatch"}
      style:background-color={toSafeCssColor(c)}
      on:click={() => dispatch("select", c)}
    >
      {#if active}
        <svg
          aria-hidden="true"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke={getContrastColor(c)}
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
