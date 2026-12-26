<script lang="ts">
import {
  ColorController,
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorSnapshot,
  formatSnapshot,
  getContrastColor,
  getLabels,
  getLocaleDirection,
  isSameColor,
  SWATCH_GROUPS,
  type SwatchGroup,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy } from "svelte";

export let value = "#3B82F6";
export let groups: readonly SwatchGroup[] = SWATCH_GROUPS;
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

$: text = getLabels(locale, labels);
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
  data-slot="swatches-color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  dir={resolvedDir}
  class="cp-root cp-swatches {className}"
>
  <div class="cp-swatches-matrix" role="group" aria-label={text.colorSwatches} style="--cp-group-cols: {groups.length}">
    {#each groups as group (group.name)}
      <div class="cp-swatch-col">
        {#each group.colors as c (c)}
          {@const active = isSameColor(c, snap.hex)}
          <button
            type="button"
            data-slot="shade-swatch"
            data-active={active ? "true" : undefined}
            aria-label="{group.name} {text.selectColor(c)}"
            aria-pressed={active}
            title="{group.name} {c}"
            {disabled}
            class="cp-shade-btn"
            style:background-color={toSafeCssColor(c)}
            on:click={() => {
              controller.setColor(c);
              commit();
            }}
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
    {/each}
  </div>
</div>
