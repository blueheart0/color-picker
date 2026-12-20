<script lang="ts">
import { type ColorFormat, type ColorSnapshot, clamp } from "@blueheart0/color-picker-core";
import { createEventDispatcher } from "svelte";

export let snapshot: ColorSnapshot;
export let format: ColorFormat | undefined = undefined;
export let defaultFormat: ColorFormat = "hex";
export let allowFormatToggle = true;
export let enableAlpha = false;
export let disabled = false;
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  formatChange: ColorFormat;
  colorString: string;
  rgbChange: { r: number; g: number; b: number };
  hslChange: { h: number; s: number; l: number };
  alphaChange: number;
  commit: undefined;
}>();

const FORMAT_ORDER: readonly ColorFormat[] = ["hex", "rgb", "hsl"];
const rgbChannels = ["r", "g", "b"] as const;
const rgbLabels = { r: "Red", g: "Green", b: "Blue" } as const;

let innerFormat: ColorFormat = defaultFormat;
let hexInput = enableAlpha ? snapshot.hexa : snapshot.hex;
let hexFocused = false;

$: activeFormat = format ?? innerFormat;
$: formattedHex = enableAlpha ? snapshot.hexa : snapshot.hex;
$: if (!hexFocused) hexInput = formattedHex;
$: rgba = snapshot.rgba;
$: hsla = snapshot.hsla;
$: hsva = snapshot.hsva;

function cycleFormat() {
  const idx = FORMAT_ORDER.indexOf(activeFormat);
  const next = FORMAT_ORDER[(idx + 1) % FORMAT_ORDER.length];
  if (format === undefined) innerFormat = next;
  dispatch("formatChange", next);
}

function onHexFocus() {
  hexFocused = true;
}

function onHexInput(e: Event) {
  const val = (e.target as HTMLInputElement).value;
  hexInput = val;
  dispatch("colorString", val);
}

function onHexBlur() {
  hexFocused = false;
  hexInput = formattedHex;
  dispatch("commit");
}

function onHexKeyDown(e: KeyboardEvent) {
  if (e.key === "Enter") {
    hexFocused = false;
    hexInput = formattedHex;
    dispatch("commit");
  }
}

function onRgb(ch: "r" | "g" | "b", e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  const n = { r: rgba.r, g: rgba.g, b: rgba.b, [ch]: parsed };
  dispatch("rgbChange", n);
}

function onHsl(ch: "h" | "s" | "l", e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  const next = {
    h: hsla.h,
    s: hsla.s * 100,
    l: hsla.l * 100,
    [ch]: parsed,
  };
  dispatch("hslChange", next);
}

function onAlpha(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  dispatch("alphaChange", clamp(parsed, 0, 100) / 100);
}
</script>

<div data-slot="format-bar" data-format={activeFormat} class="cp-format-bar {className}">
  <div class="cp-format-fields">
    {#if activeFormat === "hex"}
      <label class="cp-format-hex-wrap">
        <input
          data-slot="hex-input"
          aria-label="Hex"
          value={hexInput}
          {disabled}
          spellcheck="false"
          class="cp-hex-input"
          on:focus={onHexFocus}
          on:input={onHexInput}
          on:blur={onHexBlur}
          on:keydown={onHexKeyDown}
        />
        <span>hex</span>
      </label>
    {:else if activeFormat === "rgb"}
      <div data-slot="channels" data-alpha={enableAlpha ? "true" : undefined} class="cp-channels">
        {#each rgbChannels as ch (ch)}
          <label class="cp-channel">
            <input
              type="number"
              data-slot="channel-{ch}"
              aria-label={rgbLabels[ch]}
              min="0"
              max="255"
              {disabled}
              value={rgba[ch]}
              class="cp-number-input"
              on:input={(e) => onRgb(ch, e)}
              on:blur={() => dispatch("commit")}
            />
            <span>{ch}</span>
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
              on:input={onAlpha}
              on:blur={() => dispatch("commit")}
            />
            <span>a%</span>
          </label>
        {/if}
      </div>
    {:else if activeFormat === "hsl"}
      <div data-slot="channels" data-alpha={enableAlpha ? "true" : undefined} class="cp-channels">
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-h"
            aria-label="Hue"
            min="0"
            max="360"
            {disabled}
            value={Math.round(hsla.h)}
            class="cp-number-input"
            on:input={(e) => onHsl("h", e)}
            on:blur={() => dispatch("commit")}
          />
          <span>h</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-s"
            aria-label="Saturation percentage"
            min="0"
            max="100"
            {disabled}
            value={Math.round(hsla.s * 100)}
            class="cp-number-input"
            on:input={(e) => onHsl("s", e)}
            on:blur={() => dispatch("commit")}
          />
          <span>s%</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-l"
            aria-label="Lightness percentage"
            min="0"
            max="100"
            {disabled}
            value={Math.round(hsla.l * 100)}
            class="cp-number-input"
            on:input={(e) => onHsl("l", e)}
            on:blur={() => dispatch("commit")}
          />
          <span>l%</span>
        </label>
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
              on:input={onAlpha}
              on:blur={() => dispatch("commit")}
            />
            <span>a%</span>
          </label>
        {/if}
      </div>
    {/if}
  </div>

  {#if allowFormatToggle}
    <button
      type="button"
      data-slot="format-toggle"
      aria-label="Switch color format"
      title="Switch color format (HEX / RGB / HSL)"
      {disabled}
      class="cp-format-toggle"
      on:click={cycleFormat}
    >
      <svg
        aria-hidden="true"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="m7 15 5 5 5-5" />
        <path d="m7 9 5-5 5 5" />
      </svg>
    </button>
  {/if}
</div>
