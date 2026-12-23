<script lang="ts">
import {
  ChromeColorPicker,
  ColorArea,
  ColorController,
  ColorInput,
  ColorPicker,
  type ColorPickerLocale,
  ColorPickerPopover,
  ColorSwatch,
  ContrastBadge,
  HueSlider,
} from "@blueheart0/color-picker-svelte";
import { onDestroy } from "svelte";

export let mode: "popover" | "custom" | "controlled" | "themes" | "contrast" | "oklch" | "color-input";
export let locale: ColorPickerLocale = "en";

const initialColor =
  mode === "oklch"
    ? "oklch(0.623 0.188 259.8)"
    : mode === "color-input"
      ? "#10B981"
      : mode === "contrast"
        ? "#1D4ED8"
        : "#6366F1";

let color = initialColor;
let recent = ["#7C3AED", "#0EA5E9", "#10B981"];

const themes = ["neutral", "ocean", "emerald", "amber", "rose"] as const;

const controller = new ColorController("#EC4899");
let snap = controller.snapshot;
const off = controller.subscribe((s) => {
  snap = s;
});
onDestroy(off);

function onAreaChange(e: CustomEvent<{ s: number; v: number }>) {
  controller.setSV(e.detail.s, e.detail.v);
}

function onHueChange(e: CustomEvent<number>) {
  controller.setHue(e.detail);
}
</script>

{#if mode === "popover"}
  <div class="flex flex-wrap gap-3">
    <ColorPickerPopover bind:value={color} {locale} variant="chrome" enableAlpha />
    <ColorPickerPopover bind:value={color} {locale} variant="wheel" enableAlpha />
    <ColorPickerPopover bind:value={color} {locale} variant="circle" />
    <ColorPickerPopover bind:value={color} {locale} variant="swatches" />
  </div>
{:else if mode === "custom"}
  <div class="cp-root">
    <ColorArea hsva={snap.hsva} hex={snap.hex} {locale} on:change={onAreaChange} />
    <div class="cp-row">
      <ColorSwatch color={snap.hex} circle />
      <HueSlider hue={snap.hsva.h} {locale} on:change={onHueChange} />
    </div>
    <div class="text-center font-mono text-xs">{snap.hex}</div>
  </div>
{:else if mode === "controlled"}
  <div class="space-y-3">
    <ColorPicker bind:value={color} bind:recentColors={recent} {locale} />
    <p class="text-center font-mono text-sm">{color}</p>
  </div>
{:else if mode === "themes"}
  <div class="flex flex-wrap justify-center gap-4">
    {#each themes as t}
      <div class="space-y-1.5">
        <p class="text-center text-xs font-medium capitalize text-muted-foreground">{t}</p>
        <ColorPicker value="#336699" theme={t} {locale} />
      </div>
    {/each}
  </div>
{:else if mode === "contrast"}
  <div class="space-y-2">
    <ColorPicker bind:value={color} {locale} contrastAgainst="#FFFFFF" />
    <ContrastBadge foreground={color} background="#09090B" {locale} />
  </div>
{:else if mode === "oklch"}
  <div class="space-y-3">
    <ChromeColorPicker bind:value={color} {locale} outputFormat="oklch" defaultFormat="oklch" enableAlpha />
    <p class="text-center font-mono text-xs">{color}</p>
  </div>
{:else if mode === "color-input"}
  <div class="space-y-3">
    <ColorInput bind:value={color} {locale} name="accent" clearable copyable contrastAgainst="#FFFFFF" />
    <p class="font-mono text-xs text-muted-foreground">Form value: {color || "(empty)"}</p>
  </div>
{/if}
