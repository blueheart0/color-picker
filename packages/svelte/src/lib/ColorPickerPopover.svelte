<script lang="ts" context="module">
let popoverUid = 0;
</script>

<script lang="ts">
import {
  type ColorPickerTheme,
  type ColorPickerVariant,
  computePopoverPosition,
  type PopoverAlign,
  type PopoverSide,
  type SwatchGroup,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy, tick } from "svelte";
import ChromeColorPicker from "./ChromeColorPicker.svelte";
import CircleColorPicker from "./CircleColorPicker.svelte";
import ColorPicker from "./ColorPicker.svelte";
import CompactColorPicker from "./CompactColorPicker.svelte";
import SliderColorPicker from "./SliderColorPicker.svelte";
import SwatchesColorPicker from "./SwatchesColorPicker.svelte";

export let value = "#336699";
export let open = false;
export let variant: ColorPickerVariant = "default";
export let side: PopoverSide = "bottom";
export let align: PopoverAlign = "start";
export let enableAlpha = false;
export let disabled = false;
export let theme: ColorPickerTheme = "neutral";
export let colors: readonly string[] | undefined = undefined;
export let groups: readonly SwatchGroup[] | undefined = undefined;
export let recentColors: string[] = [];
export let triggerLabel = "Pick color";
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  change: string;
  openChange: boolean;
}>();

const dialogId = `cp-popover-${++popoverUid}`;
let triggerEl: HTMLButtonElement;
let panelEl: HTMLDivElement | undefined;
let coords = { top: 0, left: 0, side };
let listenersAttached = false;

function popoverManual(node: HTMLElement) {
  node.setAttribute("popover", "manual");
  if (typeof node.showPopover === "function") {
    try {
      node.showPopover();
    } catch {
      // Already open or unsupported in jsdom.
    }
  }
  return {
    destroy() {
      if (typeof node.hidePopover === "function") {
        try {
          node.hidePopover();
        } catch {
          // Already hidden.
        }
      }
    },
  };
}

function setOpen(next: boolean, restoreFocus = false) {
  if (open !== next) {
    open = next;
    dispatch("openChange", next);
  }
  if (!next && restoreFocus) {
    triggerEl?.focus();
  }
}

function handleChange(e: CustomEvent<string>) {
  value = e.detail;
  dispatch("change", e.detail);
}

function updatePosition() {
  if (!triggerEl || !panelEl) return;
  coords = computePopoverPosition(
    triggerEl.getBoundingClientRect(),
    { width: panelEl.offsetWidth || 256, height: panelEl.offsetHeight || 280 },
    { width: window.innerWidth, height: window.innerHeight },
    { side, align },
  );
}

function onPointerDown(e: PointerEvent) {
  const target = e.target as Node | null;
  if (!target) return;
  if (panelEl?.contains(target) || triggerEl?.contains(target)) return;
  setOpen(false);
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape") {
    e.preventDefault();
    setOpen(false, true);
  }
}

function attachListeners() {
  if (listenersAttached || typeof window === "undefined") return;
  window.addEventListener("pointerdown", onPointerDown, true);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", updatePosition);
  window.addEventListener("scroll", updatePosition, true);
  listenersAttached = true;
}

function detachListeners() {
  if (!listenersAttached || typeof window === "undefined") return;
  window.removeEventListener("pointerdown", onPointerDown, true);
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("resize", updatePosition);
  window.removeEventListener("scroll", updatePosition, true);
  listenersAttached = false;
}

async function syncOpenState(isOpen: boolean, _side: PopoverSide, _align: PopoverAlign) {
  if (isOpen) {
    attachListeners();
    await tick();
    updatePosition();
  } else {
    detachListeners();
  }
}

$: void syncOpenState(open, side, align);

onDestroy(detachListeners);
</script>

<div class="cp-popover-root {className}">
  <button
    bind:this={triggerEl}
    type="button"
    data-slot="popover-trigger"
    aria-haspopup="dialog"
    aria-expanded={open}
    aria-controls={open ? dialogId : undefined}
    aria-label="{triggerLabel}: {value}"
    {disabled}
    class="cp-popover-trigger"
    on:click={() => setOpen(!open)}
  >
    <span class="cp-popover-trigger-swatch">
      <span class="cp-swatch-fill" style:background={value} />
    </span>
    <span>{value.toUpperCase()}</span>
    <svg
      aria-hidden="true"
      class="cp-popover-chevron"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  </button>

  {#if open}
    <div
      bind:this={panelEl}
      id={dialogId}
      role="dialog"
      aria-label={triggerLabel}
      data-slot="popover-content"
      data-side={coords.side}
      use:popoverManual
      class="cp-popover-content"
      style:top="{coords.top}px"
      style:left="{coords.left}px"
    >
      {#if $$slots.default}
        <slot />
      {:else if variant === "chrome"}
        <ChromeColorPicker bind:value {enableAlpha} {theme} {disabled} on:change={handleChange} />
      {:else if variant === "compact"}
        <CompactColorPicker bind:value {colors} {theme} {disabled} on:change={handleChange} />
      {:else if variant === "circle"}
        <CircleColorPicker bind:value {colors} {theme} {disabled} on:change={handleChange} />
      {:else if variant === "swatches"}
        <SwatchesColorPicker bind:value {groups} {theme} {disabled} on:change={handleChange} />
      {:else if variant === "slider"}
        <SliderColorPicker bind:value {theme} {disabled} on:change={handleChange} />
      {:else}
        <ColorPicker
          bind:value
          bind:recentColors
          {enableAlpha}
          {theme}
          {disabled}
          on:change={handleChange}
        />
      {/if}
    </div>
  {/if}
</div>
