<script lang="ts">
import {
  ColorController,
  type ColorPickerTheme,
  type ColorSnapshot,
  clamp,
  isEyeDropperSupported,
  pickWithEyeDropper,
  pointToSV,
  pushRecentColor,
  stepSVFromKey,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy, onMount } from "svelte";

export let value = "#FF0000";
export let enableAlpha = false;
export let disabled = false;
export let theme: ColorPickerTheme = "neutral";
export let recentColors: string[] = [];
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{ change: string }>();

const controller = new ColorController(value);
let snap: ColorSnapshot = controller.snapshot;
let hexInput = "";
let area: HTMLDivElement;
let eyeDropper = false;
let dragging = false;
let hexFocused = false;

const out = (s: ColorSnapshot) => (enableAlpha ? s.hexa : s.hex);
let emitted = out(snap);
const off = controller.subscribe((s) => {
  snap = s;
  if (!hexFocused) hexInput = out(s);
});
onMount(() => {
  eyeDropper = isEyeDropperSupported();
});
onDestroy(off);

// controlled value → controller
$: if (value.toUpperCase() !== emitted.toUpperCase()) controller.setColor(value);
$: if (!hexFocused) hexInput = enableAlpha ? snap.hexa : snap.hex;

$: hsva = snap.hsva;
$: rgba = snap.rgba;
$: areaBg = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hsva.h} 100% 50%))`;
$: alphaBg = `linear-gradient(to right,transparent,rgb(${rgba.r} ${rgba.g} ${rgba.b}))`;

const channels = ["r", "g", "b"] as const;
const channelLabels = { r: "Red", g: "Green", b: "Blue" } as const;
const commitKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);

function push() {
  emitted = out(controller.snapshot);
  value = emitted;
  dispatch("change", emitted);
}
function commit() {
  push();
  recentColors = pushRecentColor(recentColors, controller.snapshot.hex);
}
function moveTo(e: PointerEvent) {
  if (!area) return;
  const { s, v } = pointToSV(e.clientX, e.clientY, area.getBoundingClientRect());
  controller.setSV(s, v);
  push();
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
  commit();
}
function cancelDrag() {
  dragging = false;
}
function onKey(e: KeyboardEvent) {
  if (disabled) return;
  const next = stepSVFromKey(e.key, hsva, e.shiftKey);
  if (!next) return;
  e.preventDefault();
  controller.setSV(next.s, next.v);
  commit();
}
function onHue(e: Event) {
  controller.setHue(Number((e.target as HTMLInputElement).value));
  push();
}
function onAlpha(e: Event) {
  controller.setAlpha(Number((e.target as HTMLInputElement).value) / 100);
  push();
}
function onRangeKeyUp(e: KeyboardEvent) {
  if (commitKeys.has(e.key)) commit();
}
function onHexFocus() {
  hexFocused = true;
}
function onHex(e: Event) {
  const v = (e.target as HTMLInputElement).value;
  hexInput = v;
  if (controller.setColor(v)) push();
}
function onHexBlur() {
  hexFocused = false;
  hexInput = out(controller.snapshot);
}
function onHexKeyDown(e: KeyboardEvent) {
  if (e.key === "Enter") {
    hexFocused = false;
    hexInput = out(controller.snapshot);
    commit();
  }
}
function onRgb(ch: "r" | "g" | "b", e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  const n = { r: rgba.r, g: rgba.g, b: rgba.b, [ch]: parsed };
  controller.setRgb(n.r, n.g, n.b);
  push();
}
function onAlphaInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  controller.setAlpha(clamp(parsed, 0, 100) / 100);
  push();
}
async function pick() {
  const picked = await pickWithEyeDropper();
  if (picked && controller.setColor(picked)) commit();
}
function useRecent(c: string) {
  controller.setColor(c);
  commit();
}
</script>

<div
  data-slot="color-picker"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  aria-disabled={disabled || undefined}
  class="cp-root {className}"
>
  <!-- svelte-ignore a11y-no-noninteractive-tabindex -->
  <div
    bind:this={area}
    data-slot="area"
    role="slider"
    aria-label="Saturation and brightness"
    aria-valuemin="0"
    aria-valuemax="100"
    aria-valuenow={Math.round(hsva.v * 100)}
    aria-valuetext={`saturation ${Math.round(hsva.s * 100)}%, brightness ${Math.round(hsva.v * 100)}%`}
    aria-disabled={disabled || undefined}
    tabindex={disabled ? -1 : 0}
    class="cp-area"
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
      style:background={snap.hex}
    />
  </div>

  <input
    type="range"
    data-slot="hue-slider"
    aria-label="Hue"
    min="0"
    max="360"
    {disabled}
    value={Math.round(hsva.h)}
    class="cp-range"
    style="background-image: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)"
    on:input={onHue}
    on:pointerup={commit}
    on:keyup={onRangeKeyUp}
  />

  {#if enableAlpha}
    <div data-slot="alpha-wrap" class="cp-alpha-wrap">
      <input
        type="range"
        data-slot="alpha-slider"
        aria-label="Alpha"
        min="0"
        max="100"
        {disabled}
        value={Math.round(hsva.a * 100)}
        class="cp-range"
        style:background-image={alphaBg}
        on:input={onAlpha}
        on:pointerup={commit}
        on:keyup={onRangeKeyUp}
      />
    </div>
  {/if}

  <div data-slot="hex-row" class="cp-row">
    {#if eyeDropper}
      <button
        type="button"
        data-slot="eyedropper"
        aria-label="Pick color from screen"
        {disabled}
        class="cp-icon-btn"
        on:click={pick}
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m2 22 1-1h3l9-9" />
          <path d="M3 21v-3l9-9" />
          <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" />
        </svg>
      </button>
    {/if}
    <span data-slot="swatch" class="cp-swatch">
      <span class="cp-swatch-fill" style:background={snap.rgbString} />
    </span>
    <input
      data-slot="hex-input"
      aria-label="Hex"
      value={hexInput}
      {disabled}
      spellcheck="false"
      class="cp-hex-input"
      on:focus={onHexFocus}
      on:input={onHex}
      on:blur={onHexBlur}
      on:keydown={onHexKeyDown}
    />
  </div>

  <div data-slot="channels" data-alpha={enableAlpha ? "true" : undefined} class="cp-channels">
    {#each channels as ch (ch)}
      <label class="cp-channel">
        <input
          type="number"
          data-slot="channel-{ch}"
          aria-label={channelLabels[ch]}
          min="0"
          max="255"
          {disabled}
          value={rgba[ch]}
          class="cp-number-input"
          on:input={(e) => onRgb(ch, e)}
          on:blur={commit}
        />
        {ch}
      </label>
    {/each}
    {#if enableAlpha}
      <label class="cp-channel">
        <input
          type="number"
          data-slot="channel-a"
          aria-label="Alpha percentage"
          min="0"
          max="100"
          {disabled}
          value={Math.round(hsva.a * 100)}
          class="cp-number-input"
          on:input={onAlphaInput}
          on:blur={commit}
        />
        a%
      </label>
    {/if}
  </div>

  {#if recentColors.length}
    <div data-slot="recent" class="cp-recent">
      {#each recentColors as c (c)}
        <button
          type="button"
          data-slot="recent-swatch"
          title={c}
          {disabled}
          aria-label="Use recent color {c}"
          class="cp-recent-btn"
          style:background={c}
          on:click={() => useRecent(c)}
        />
      {/each}
    </div>
  {/if}
</div>
