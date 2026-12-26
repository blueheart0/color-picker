<script lang="ts">
import {
  type ColorPickerLabels,
  type ColorPickerLocale,
  getLabels,
  type Hsva,
  pointToSV,
  stepSVFromKey,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher } from "svelte";

export let hsva: Hsva;
export let hex: string;
export let disabled = false;
export let locale: ColorPickerLocale = "en";
export let labels: Partial<ColorPickerLabels> | undefined = undefined;
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  change: { s: number; v: number };
  commit: undefined;
}>();

let area: HTMLDivElement;
let dragging = false;

$: text = getLabels(locale, labels);
$: valueText = text.describeColor(hsva);
$: pure = `hsl(${hsva.h} 100% 50%)`;
$: areaBg = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,${pure})`;

function moveTo(e: PointerEvent) {
  if (!area) return;
  const { s, v } = pointToSV(e.clientX, e.clientY, area.getBoundingClientRect());
  dispatch("change", { s, v });
}

function onDown(e: PointerEvent) {
  if (disabled) return;
  dragging = true;
  const el = e.currentTarget as HTMLElement;
  if (typeof el.setPointerCapture === "function") {
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic or unsupported pointer capture.
    }
  }
  moveTo(e);
}

function onMove(e: PointerEvent) {
  if (dragging && !disabled) moveTo(e);
}

function onUp() {
  if (!dragging) return;
  dragging = false;
  dispatch("commit");
}

function cancelDrag() {
  dragging = false;
}

function onKey(e: KeyboardEvent) {
  if (disabled) return;
  const next = stepSVFromKey(e.key, hsva, e.shiftKey);
  if (!next) return;
  e.preventDefault();
  dispatch("change", next);
  dispatch("commit");
}
</script>

<!-- svelte-ignore a11y-no-noninteractive-tabindex -->
<div
  bind:this={area}
  data-slot="area"
  data-dragging={dragging ? "true" : undefined}
  role="slider"
  aria-label={text.colorArea}
  aria-valuemin="0"
  aria-valuemax="100"
  aria-valuenow={Math.round(hsva.v * 100)}
  aria-valuetext={valueText}
  aria-disabled={disabled || undefined}
  tabindex={disabled ? -1 : 0}
  class="cp-area {className}"
  style:background-image={areaBg}
  on:pointerdown={onDown}
  on:pointermove={onMove}
  on:pointerup={onUp}
  on:pointercancel={cancelDrag}
  on:lostpointercapture={cancelDrag}
  on:keydown={onKey}
>
  <span
    data-slot="sv-thumb"
    class="cp-sv-thumb"
    style:left="{hsva.s * 100}%"
    style:top="{(1 - hsva.v) * 100}%"
    style:background-color={toSafeCssColor(hex)}
  />
</div>
