<script lang="ts">
import {
  ColorController,
  type ColorPickerTheme,
  type ColorSnapshot,
  getContrastColor,
  isSameColor,
  SWATCH_GROUPS,
  type SwatchGroup,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy } from "svelte";

export let value = "#3B82F6";
export let groups: readonly SwatchGroup[] = SWATCH_GROUPS;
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
  data-slot="swatches-color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  class="cp-root cp-swatches {className}"
>
  <div class="cp-swatches-matrix" style="--cp-group-cols: {groups.length}">
    {#each groups as group (group.name)}
      <div class="cp-swatch-col">
        {#each group.colors as c (c)}
          {@const active = isSameColor(c, snap.hex)}
          <button
            type="button"
            data-slot="shade-swatch"
            data-active={active ? "true" : undefined}
            aria-label="{group.name} {c}"
            aria-pressed={active}
            title="{group.name} {c}"
            {disabled}
            class="cp-shade-btn"
            style:background={c}
            on:click={() => {
              controller.setColor(c);
              emit();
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
