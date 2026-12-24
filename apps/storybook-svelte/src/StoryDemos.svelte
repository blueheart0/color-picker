<script lang="ts">
import {
  ChromeColorPicker,
  ColorArea,
  ColorController,
  ColorInput,
  ColorPicker,
  type ColorPickerDirection,
  type ColorPickerLocale,
  ColorPickerPopover,
  type ColorPickerTheme,
  ColorSwatch,
  ContrastBadge,
  getLocaleDirection,
  HueSlider,
} from "@blueheart0/color-picker-svelte";
import { onDestroy } from "svelte";

export let mode:
  | "popover"
  | "custom"
  | "controlled"
  | "themes"
  | "contrast"
  | "oklch"
  | "color-input"
  | "rtl-popover-input";
export let locale: ColorPickerLocale = "en";
export let dir: ColorPickerDirection | undefined = undefined;
export let theme: ColorPickerTheme = "neutral";
export let disabled = false;

$: resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);

const initialColor =
  mode === "oklch"
    ? "oklch(0.623 0.188 259.8)"
    : mode === "color-input"
      ? "#10B981"
      : mode === "contrast"
        ? "#1D4ED8"
        : mode === "rtl-popover-input"
          ? "#0F766E"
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
    <ColorPickerPopover bind:value={color} {locale} {dir} {theme} {disabled} variant="chrome" enableAlpha />
    <ColorPickerPopover bind:value={color} {locale} {dir} {theme} {disabled} variant="wheel" enableAlpha />
    <ColorPickerPopover bind:value={color} {locale} {dir} {theme} {disabled} variant="circle" />
    <ColorPickerPopover bind:value={color} {locale} {dir} {theme} {disabled} variant="swatches" />
  </div>
{:else if mode === "custom"}
  <div class="cp-root" data-theme={theme} data-disabled={disabled ? "true" : undefined} dir={resolvedDir}>
    <ColorArea hsva={snap.hsva} hex={snap.hex} {locale} {disabled} on:change={onAreaChange} />
    <div class="cp-row">
      <ColorSwatch color={snap.hex} circle />
      <HueSlider hue={snap.hsva.h} {locale} {disabled} on:change={onHueChange} />
    </div>
    <div class="text-center font-mono text-xs">{snap.hex}</div>
  </div>
{:else if mode === "controlled"}
  <div class="space-y-3">
    <ColorPicker bind:value={color} bind:recentColors={recent} {locale} {dir} {theme} {disabled} />
    <p class="text-center font-mono text-sm">{color}</p>
  </div>
{:else if mode === "themes"}
  <div class="flex flex-wrap justify-center gap-4">
    {#each themes as t}
      <div class="space-y-1.5">
        <p class="text-center text-xs font-medium capitalize text-muted-foreground">{t}</p>
        <ColorPicker value="#336699" theme={t} {locale} {dir} />
      </div>
    {/each}
  </div>
{:else if mode === "contrast"}
  <div class="space-y-2">
    <ColorPicker bind:value={color} {locale} {dir} {theme} contrastAgainst="#FFFFFF" />
    <ContrastBadge foreground={color} background="#09090B" {locale} {dir} />
  </div>
{:else if mode === "oklch"}
  <div class="space-y-3">
    <ChromeColorPicker bind:value={color} {locale} {dir} {theme} outputFormat="oklch" defaultFormat="oklch" enableAlpha />
    <p class="text-center font-mono text-xs">{color}</p>
  </div>
{:else if mode === "color-input"}
  <div class="space-y-3">
    <ColorInput bind:value={color} {locale} {dir} {theme} {disabled} name="accent" clearable copyable contrastAgainst="#FFFFFF" />
    <p class="font-mono text-xs text-muted-foreground">Form value: {color || "(empty)"}</p>
  </div>
{:else if mode === "rtl-popover-input"}
  <div class="flex flex-col items-end gap-4">
    <ColorInput bind:value={color} locale="ar" enableAlpha clearable copyable contrastAgainst="#FFFFFF" />
    <div class="flex flex-wrap gap-3">
      <ColorPickerPopover bind:value={color} locale="ar" variant="chrome" enableAlpha />
      <ColorPickerPopover bind:value={color} locale="ar" dir="ltr" variant="wheel" enableAlpha />
    </div>
  </div>
{/if}
