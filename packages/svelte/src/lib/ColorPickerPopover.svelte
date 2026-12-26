<script lang="ts" context="module">
let popoverUid = 0;
</script>

<script lang="ts">
import {
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorPickerVariant,
  type ColorSnapshot,
  computePopoverPosition,
  getLabels,
  getLocaleDirection,
  type PopoverAlign,
  type PopoverSide,
  type SwatchGroup,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { createEventDispatcher, onDestroy, onMount, tick } from "svelte";
import ChromeColorPicker from "./ChromeColorPicker.svelte";
import CircleColorPicker from "./CircleColorPicker.svelte";
import ColorPicker from "./ColorPicker.svelte";
import CompactColorPicker from "./CompactColorPicker.svelte";
import SliderColorPicker from "./SliderColorPicker.svelte";
import SwatchesColorPicker from "./SwatchesColorPicker.svelte";
import WheelColorPicker from "./WheelColorPicker.svelte";

export let value = "#336699";
export let open = false;
export let id: string | undefined = undefined;
export let variant: ColorPickerVariant = "default";
export let outputFormat: ColorFormat = "hex";
export let side: PopoverSide = "bottom";
export let align: PopoverAlign = "start";
export let enableAlpha = false;
export let disabled = false;
export let theme: ColorPickerTheme = "neutral";
export let colors: readonly string[] | undefined = undefined;
export let groups: readonly SwatchGroup[] | undefined = undefined;
export let recentColors: string[] = [];
export let locale: ColorPickerLocale = "en";
export let dir: ColorPickerDirection | undefined = undefined;
export let labels: Partial<ColorPickerLabels> | undefined = undefined;
export let contrastAgainst: string | undefined = undefined;
export let triggerLabel: string | undefined = undefined;
export let onChangeEnd: ((value: string, snapshot?: ColorSnapshot) => void) | undefined = undefined;
let className = "";

export { className as class };

const dispatch = createEventDispatcher<{
  change: string;
  changeEnd: string;
  openChange: boolean;
}>();

let generatedId: string | undefined;
let rootEl: HTMLDivElement;
const FOCUSABLE_SELECTOR =
  'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"]), [role="slider"]:not([aria-disabled="true"])';
let triggerEl: HTMLButtonElement;
let panelEl: HTMLDivElement | undefined;
let coords = { top: 0, left: 0, side };
let listenersAttached = false;
let rendered = open;
let wasOpen = false;
let closing = false;
let closeTimer: ReturnType<typeof setTimeout> | undefined;
let closeCleanup: (() => void) | undefined;

function cancelClose() {
  if (closeTimer !== undefined) {
    clearTimeout(closeTimer);
    closeTimer = undefined;
  }
  closeCleanup?.();
  closeCleanup = undefined;
  closing = false;
}

$: dialogId = id ?? generatedId;
$: text = getLabels(locale, labels);
$: resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);
$: resolvedTriggerLabel = triggerLabel ?? text.openPicker;

function popoverManual(node: HTMLElement) {
  if (typeof node.showPopover === "function") {
    node.setAttribute("popover", "manual");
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

function handleChangeEnd(next: string, snapshot?: ColorSnapshot) {
  onChangeEnd?.(next, snapshot);
  dispatch("changeEnd", next);
}

function updatePosition() {
  if (!triggerEl || !panelEl) return;
  const effectiveDir: ColorPickerDirection =
    resolvedDir ?? (getComputedStyle(triggerEl).direction === "rtl" ? "rtl" : "ltr");
  coords = computePopoverPosition(
    triggerEl.getBoundingClientRect(),
    { width: panelEl.offsetWidth || 256, height: panelEl.offsetHeight || 280 },
    { width: window.innerWidth, height: window.innerHeight },
    { side, align, dir: effectiveDir },
  );
}

function onPointerDown(e: PointerEvent) {
  const target = e.target as Node | null;
  if (!target) return;
  if (panelEl?.contains(target) || triggerEl?.contains(target)) return;
  setOpen(false);
}

function onFocusOut(e: FocusEvent) {
  const next = e.relatedTarget;
  if (open && next instanceof Node && !rootEl.contains(next)) {
    setOpen(false);
  }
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

async function syncOpenState(
  isOpen: boolean,
  _side: PopoverSide,
  _align: PopoverAlign,
  _dir: ColorPickerDirection | undefined,
) {
  if (isOpen) {
    cancelClose();
    rendered = true;
    attachListeners();
    await tick();
    if (!open) return;
    updatePosition();
    if (!wasOpen) {
      const firstFocusable = panelEl?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (firstFocusable ?? panelEl)?.focus();
    }
    wasOpen = true;
  } else {
    wasOpen = false;
    detachListeners();
    if (!rendered) return;
    const node = panelEl;
    if (!node || typeof node.getAnimations !== "function") {
      cancelClose();
      rendered = false;
      return;
    }
    cancelClose();
    closing = true;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      cancelClose();
      rendered = false;
    };
    const onAnimationEnd = (e: AnimationEvent) => {
      if (e.target === node) finish();
    };
    node.addEventListener("animationend", onAnimationEnd);
    closeTimer = setTimeout(finish, 200);
    closeCleanup = () => node.removeEventListener("animationend", onAnimationEnd);
  }
}

$: void syncOpenState(open, side, align, resolvedDir);

onMount(() => {
  generatedId = `cp-popover-${++popoverUid}`;
});

onDestroy(() => {
  cancelClose();
  detachListeners();
});
</script>

<div bind:this={rootEl} on:focusout={onFocusOut} dir={resolvedDir} class="cp-popover-root {className}">
  <button
    bind:this={triggerEl}
    type="button"
    data-slot="popover-trigger"
    aria-haspopup="dialog"
    aria-expanded={open}
    aria-controls={open ? dialogId : undefined}
    aria-label="{resolvedTriggerLabel}: {value}"
    {disabled}
    class="cp-popover-trigger"
    on:click={() => setOpen(!open)}
  >
    <span class="cp-popover-trigger-swatch">
      <span class="cp-swatch-fill" style:background-color={toSafeCssColor(value)} />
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

  {#if rendered}
    <div
      bind:this={panelEl}
      id={dialogId}
      role="dialog"
      tabindex="-1"
      dir={resolvedDir}
      aria-label={resolvedTriggerLabel}
      data-slot="popover-content"
      data-side={coords.side}
      data-closing={closing ? "true" : undefined}
      use:popoverManual
      class="cp-popover-content"
      style:top="{coords.top}px"
      style:left="{coords.left}px"
    >
      {#if $$slots.default}
        <slot />
      {:else if variant === "chrome"}
        <ChromeColorPicker
          bind:value
          {enableAlpha}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          {contrastAgainst}
          on:change={handleChange}
          onChangeEnd={handleChangeEnd}
        />
      {:else if variant === "compact"}
        <CompactColorPicker
          bind:value
          {colors}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          on:change={handleChange}
          onChangeEnd={handleChangeEnd}
        />
      {:else if variant === "circle"}
        <CircleColorPicker
          bind:value
          {colors}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          on:change={handleChange}
          onChangeEnd={handleChangeEnd}
        />
      {:else if variant === "swatches"}
        <SwatchesColorPicker
          bind:value
          {groups}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          on:change={handleChange}
          onChangeEnd={handleChangeEnd}
        />
      {:else if variant === "slider"}
        <SliderColorPicker
          bind:value
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          on:change={handleChange}
          onChangeEnd={handleChangeEnd}
        />
      {:else if variant === "wheel"}
        <WheelColorPicker
          bind:value
          {enableAlpha}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          {contrastAgainst}
          on:change={handleChange}
          onChangeEnd={handleChangeEnd}
        />
      {:else}
        <ColorPicker
          bind:value
          bind:recentColors
          {enableAlpha}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          {contrastAgainst}
          on:change={handleChange}
          onChangeEnd={handleChangeEnd}
        />
      {/if}
    </div>
  {/if}
</div>
