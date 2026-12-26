<script lang="ts">
import {
  type ColorPickerLabels,
  type ColorPickerLocale,
  getLabels,
  pointToWheelHue,
  stepHueFromKey,
  toSafeCssColor,
  wheelHueThumbPosition,
} from "@blueheart0/color-picker-core";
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

let ringEl: HTMLDivElement;
let dragging = false;

$: text = getLabels(locale, labels);
$: thumb = wheelHueThumbPosition(hue);

function moveTo(e: PointerEvent) {
  if (!ringEl) return;
  const nextHue = pointToWheelHue(e.clientX, e.clientY, ringEl.getBoundingClientRect());
  dispatch("change", nextHue);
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
  const next = stepHueFromKey(e.key, hue, e.shiftKey);
  if (next === null) return;
  e.preventDefault();
  dispatch("change", next);
  dispatch("commit");
}
</script>

<div data-slot="color-wheel" data-dragging={dragging ? "true" : undefined} class="cp-wheel {className}">
  <!-- svelte-ignore a11y-no-noninteractive-tabindex -->
  <div
    bind:this={ringEl}
    data-slot="wheel-ring"
    role="slider"
    aria-label={text.colorWheel}
    aria-valuemin="0"
    aria-valuemax="360"
    aria-valuenow={Math.round(hue)}
    aria-valuetext={`${Math.round(hue)}°`}
    aria-disabled={disabled || undefined}
    tabindex={disabled ? -1 : 0}
    class="cp-wheel-ring"
    on:pointerdown={onDown}
    on:pointermove={onMove}
    on:pointerup={onUp}
    on:pointercancel={cancelDrag}
    on:lostpointercapture={cancelDrag}
    on:keydown={onKey}
  />
  <span
    data-slot="wheel-thumb"
    class="cp-wheel-thumb"
    style:left="{thumb.left}%"
    style:top="{thumb.top}%"
    style:background-color={toSafeCssColor(`hsl(${hue} 100% 50%)`)}
  />
  <div class="cp-wheel-inner">
    <slot />
  </div>
</div>
