<script lang="ts">
import {
  type ColorFormat,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorSnapshot,
  clamp,
  getLabels,
  stepChannelFromKey,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher } from "svelte";

export let snapshot: ColorSnapshot;
export let format: ColorFormat | undefined = undefined;
export let defaultFormat: ColorFormat = "hex";
export let allowFormatToggle = true;
export let enableAlpha = false;
export let disabled = false;
export let locale: ColorPickerLocale = "en";
export let labels: Partial<ColorPickerLabels> | undefined = undefined;
export let onOklchChange: ((lPercent: number, c: number, h: number) => void) | undefined = undefined;
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  formatChange: ColorFormat;
  colorString: string;
  rgbChange: { r: number; g: number; b: number };
  hslChange: { h: number; s: number; l: number };
  oklchChange: { l: number; c: number; h: number };
  alphaChange: number;
  commit: undefined;
}>();

const FORMAT_ORDER: readonly ColorFormat[] = ["hex", "rgb", "hsl", "oklch"];
const rgbChannels = ["r", "g", "b"] as const;

let innerFormat: ColorFormat = defaultFormat;
let hexInput = enableAlpha ? snapshot.hexa : snapshot.hex;
let hexFocused = false;

$: text = getLabels(locale, labels);
$: activeFormat = format ?? innerFormat;
$: formattedHex = enableAlpha ? snapshot.hexa : snapshot.hex;
$: if (!hexFocused) hexInput = formattedHex;
$: rgba = snapshot.rgba;
$: hsla = snapshot.hsla;
$: oklcha = snapshot.oklcha;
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

function onRgbKeyDown(ch: "r" | "g" | "b", e: KeyboardEvent) {
  const stepped = stepChannelFromKey(e.key, rgba[ch], 0, 255, e.shiftKey, 1);
  if (stepped === null) return;
  e.preventDefault();
  const n = { r: rgba.r, g: rgba.g, b: rgba.b, [ch]: stepped };
  dispatch("rgbChange", n);
  dispatch("commit");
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

function onHslKeyDown(ch: "h" | "s" | "l", e: KeyboardEvent) {
  const current = ch === "h" ? Math.round(hsla.h) : Math.round(hsla[ch] * 100);
  const max = ch === "h" ? 360 : 100;
  const stepped = stepChannelFromKey(e.key, current, 0, max, e.shiftKey, 1);
  if (stepped === null) return;
  e.preventDefault();
  const next = {
    h: hsla.h,
    s: hsla.s * 100,
    l: hsla.l * 100,
    [ch]: stepped,
  };
  dispatch("hslChange", next);
  dispatch("commit");
}

function emitOklch(lPercent: number, c: number, h: number) {
  onOklchChange?.(lPercent, c, h);
  dispatch("oklchChange", { l: lPercent, c, h });
}

function onOklch(ch: "l" | "c" | "h", e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  const lPercent = ch === "l" ? parsed : oklcha.l * 100;
  const c = ch === "c" ? parsed : oklcha.c;
  const h = ch === "h" ? parsed : oklcha.h;
  emitOklch(lPercent, c, h);
}

function onOklchKeyDown(ch: "l" | "c" | "h", e: KeyboardEvent) {
  const current =
    ch === "l" ? Math.round(oklcha.l * 100) : ch === "c" ? Math.round(oklcha.c * 1000) / 1000 : Math.round(oklcha.h);
  const max = ch === "l" ? 100 : ch === "c" ? 0.4 : 360;
  const baseStep = ch === "c" ? 0.005 : 1;
  const stepped = stepChannelFromKey(e.key, current, 0, max, e.shiftKey, baseStep);
  if (stepped === null) return;
  e.preventDefault();
  const lPercent = ch === "l" ? stepped : oklcha.l * 100;
  const c = ch === "c" ? Math.round(stepped * 1000) / 1000 : oklcha.c;
  const h = ch === "h" ? stepped : oklcha.h;
  emitOklch(lPercent, c, h);
  dispatch("commit");
}

function onAlpha(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  dispatch("alphaChange", clamp(parsed, 0, 100) / 100);
}

function onAlphaKeyDown(e: KeyboardEvent) {
  const stepped = stepChannelFromKey(e.key, Math.round(hsva.a * 100), 0, 100, e.shiftKey, 1);
  if (stepped === null) return;
  e.preventDefault();
  dispatch("alphaChange", stepped / 100);
  dispatch("commit");
}
</script>

<div data-slot="format-bar" data-format={activeFormat} class="cp-format-bar {className}">
  <div class="cp-format-fields">
    {#key activeFormat}
    {#if activeFormat === "hex"}
      <label class="cp-format-hex-wrap">
        <input
          data-slot="hex-input"
          aria-label={text.hexValue}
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
              aria-label={ch === "r" ? text.red : ch === "g" ? text.green : text.blue}
              min="0"
              max="255"
              {disabled}
              value={rgba[ch]}
              class="cp-number-input"
              on:input={(e) => onRgb(ch, e)}
              on:keydown={(e) => onRgbKeyDown(ch, e)}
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
              aria-label={text.alphaPercentage}
              min="0"
              max="100"
              {disabled}
              value={Math.round(hsva.a * 100)}
              class="cp-number-input"
              on:input={onAlpha}
              on:keydown={onAlphaKeyDown}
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
            aria-label={text.hueChannel}
            min="0"
            max="360"
            {disabled}
            value={Math.round(hsla.h)}
            class="cp-number-input"
            on:input={(e) => onHsl("h", e)}
            on:keydown={(e) => onHslKeyDown("h", e)}
            on:blur={() => dispatch("commit")}
          />
          <span>h</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-s"
            aria-label={text.saturationPercentage}
            min="0"
            max="100"
            {disabled}
            value={Math.round(hsla.s * 100)}
            class="cp-number-input"
            on:input={(e) => onHsl("s", e)}
            on:keydown={(e) => onHslKeyDown("s", e)}
            on:blur={() => dispatch("commit")}
          />
          <span>s%</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-l"
            aria-label={text.lightnessPercentage}
            min="0"
            max="100"
            {disabled}
            value={Math.round(hsla.l * 100)}
            class="cp-number-input"
            on:input={(e) => onHsl("l", e)}
            on:keydown={(e) => onHslKeyDown("l", e)}
            on:blur={() => dispatch("commit")}
          />
          <span>l%</span>
        </label>
        {#if enableAlpha}
          <label class="cp-channel">
            <input
              type="number"
              data-slot="channel-a"
              aria-label={text.alphaPercentage}
              min="0"
              max="100"
              {disabled}
              value={Math.round(hsva.a * 100)}
              class="cp-number-input"
              on:input={onAlpha}
              on:keydown={onAlphaKeyDown}
              on:blur={() => dispatch("commit")}
            />
            <span>a%</span>
          </label>
        {/if}
      </div>
    {:else if activeFormat === "oklch"}
      <div data-slot="channels" data-alpha={enableAlpha ? "true" : undefined} class="cp-channels">
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-l"
            aria-label={text.oklchLightnessPercentage}
            min="0"
            max="100"
            {disabled}
            value={Math.round(oklcha.l * 100)}
            class="cp-number-input"
            on:input={(e) => onOklch("l", e)}
            on:keydown={(e) => onOklchKeyDown("l", e)}
            on:blur={() => dispatch("commit")}
          />
          <span>l%</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-c"
            aria-label={text.oklchChroma}
            min="0"
            max="0.4"
            step="0.005"
            {disabled}
            value={Math.round(oklcha.c * 1000) / 1000}
            class="cp-number-input"
            on:input={(e) => onOklch("c", e)}
            on:keydown={(e) => onOklchKeyDown("c", e)}
            on:blur={() => dispatch("commit")}
          />
          <span>c</span>
        </label>
        <label class="cp-channel">
          <input
            type="number"
            data-slot="channel-h"
            aria-label={text.oklchHue}
            min="0"
            max="360"
            {disabled}
            value={Math.round(oklcha.h)}
            class="cp-number-input"
            on:input={(e) => onOklch("h", e)}
            on:keydown={(e) => onOklchKeyDown("h", e)}
            on:blur={() => dispatch("commit")}
          />
          <span>h</span>
        </label>
        {#if enableAlpha}
          <label class="cp-channel">
            <input
              type="number"
              data-slot="channel-a"
              aria-label={text.alphaPercentage}
              min="0"
              max="100"
              {disabled}
              value={Math.round(hsva.a * 100)}
              class="cp-number-input"
              on:input={onAlpha}
              on:keydown={onAlphaKeyDown}
              on:blur={() => dispatch("commit")}
            />
            <span>a%</span>
          </label>
        {/if}
      </div>
    {/if}
    {/key}
  </div>

  {#if allowFormatToggle}
    <button
      type="button"
      data-slot="format-toggle"
      aria-label={text.formatToggle}
      title="{text.formatToggle} (HEX / RGB / HSL / OKLCH)"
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
