<script lang="ts" context="module">
let colorInputUid = 0;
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
  formatSnapshot,
  getLabels,
  getLocaleDirection,
  type PopoverAlign,
  type PopoverSide,
  parseColor,
  rgbToHsv,
  snapshotFrom,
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

export let value = "";
export let name: string | undefined = undefined;
export let allowEmpty = false;
export let clearable = false;
export let copyable = false;
export let placeholder = "#RRGGBB";
export let variant: ColorPickerVariant = "chrome";
export let outputFormat: ColorFormat = "hex";
export let enableAlpha = false;
export let locale: ColorPickerLocale = "en";
export let dir: ColorPickerDirection | undefined = undefined;
export let labels: Partial<ColorPickerLabels> | undefined = undefined;
export let contrastAgainst: string | undefined = undefined;
export let theme: ColorPickerTheme = "neutral";
export let disabled = false;
export let colors: readonly string[] | undefined = undefined;
export let groups: readonly SwatchGroup[] | undefined = undefined;
export let recentColors: string[] = [];
export let side: PopoverSide = "bottom";
export let align: PopoverAlign = "start";
export let open = false;
export let id: string | undefined = undefined;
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
let swatchBtnEl: HTMLButtonElement;
let panelEl: HTMLDivElement | undefined;
let coords = { top: 0, left: 0, side };
let listenersAttached = false;
let focused = false;
let draft = value;
let copied = false;
let copyTimer: ReturnType<typeof setTimeout> | undefined;
let rendered = open;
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
$: parsed = value.trim() ? parseColor(value) : null;
$: isEmpty = !parsed;
$: pickerValue = parsed ? value : "#336699";
$: if (!focused) draft = value;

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
  if (disabled && next) return;
  if (open !== next) {
    open = next;
    dispatch("openChange", next);
  }
  if (!next && restoreFocus) {
    swatchBtnEl?.focus();
  }
}

function emitValue(next: string) {
  value = next;
  draft = next;
  dispatch("change", next);
}

function commitValue(next: string, snapshot?: ColorSnapshot) {
  emitValue(next);
  handlePickerChangeEnd(next, snapshot);
}

function handlePickerChange(e: CustomEvent<string>) {
  emitValue(e.detail);
}

function handlePickerChangeEnd(next: string, snapshot?: ColorSnapshot) {
  onChangeEnd?.(next, snapshot);
  dispatch("changeEnd", next);
}

function onTextFocus() {
  focused = true;
}

function onTextInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  draft = raw;
  if (raw.trim() === "") {
    if (allowEmpty) emitValue("");
    return;
  }
  const rgba = parseColor(raw);
  if (rgba) {
    const formatted = formatSnapshot(snapshotFrom(rgbToHsv(rgba)), outputFormat, enableAlpha);
    value = formatted;
    dispatch("change", formatted);
  }
}

function onTextBlur() {
  focused = false;
  if (draft.trim() === "" && allowEmpty) {
    if (value !== "") commitValue("");
    else draft = "";
    return;
  }
  const rgba = parseColor(draft);
  if (rgba) {
    const snapshot = snapshotFrom(rgbToHsv(rgba));
    commitValue(formatSnapshot(snapshot, outputFormat, enableAlpha), snapshot);
  } else {
    draft = value;
  }
}

function onTextKeyDown(e: KeyboardEvent) {
  if (e.key === "Enter") {
    if (draft.trim() === "" && allowEmpty) {
      commitValue("");
      return;
    }
    const rgba = parseColor(draft);
    if (rgba) {
      const snapshot = snapshotFrom(rgbToHsv(rgba));
      commitValue(formatSnapshot(snapshot, outputFormat, enableAlpha), snapshot);
    } else {
      draft = value;
    }
  } else if (e.key === "Escape" && open) {
    e.preventDefault();
    setOpen(false, true);
  }
}

function clear() {
  if (disabled) return;
  commitValue("");
}

async function copy() {
  if (disabled || !value) return;
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
    }
    copied = true;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copied = false;
    }, 1500);
  } catch {
    // Clipboard unavailable or denied.
  }
}

function updatePosition() {
  if (!swatchBtnEl || !panelEl) return;
  const anchor = swatchBtnEl.closest(".cp-input-group") ?? swatchBtnEl;
  const effectiveDir: ColorPickerDirection =
    resolvedDir ?? (getComputedStyle(anchor).direction === "rtl" ? "rtl" : "ltr");
  coords = computePopoverPosition(
    anchor.getBoundingClientRect(),
    { width: panelEl.offsetWidth || 256, height: panelEl.offsetHeight || 280 },
    { width: window.innerWidth, height: window.innerHeight },
    { side, align, dir: effectiveDir },
  );
}

function onPointerDown(e: PointerEvent) {
  const target = e.target as Node | null;
  if (!target) return;
  if (panelEl?.contains(target) || swatchBtnEl?.contains(target)) return;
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
    updatePosition();
  } else {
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
  generatedId = `cp-input-popover-${++colorInputUid}`;
});

onDestroy(() => {
  cancelClose();
  detachListeners();
  if (copyTimer) clearTimeout(copyTimer);
});
</script>

<div
  bind:this={rootEl}
  on:focusout={onFocusOut}
  data-slot="color-input"
  data-theme={theme}
  data-disabled={disabled ? "true" : undefined}
  dir={resolvedDir}
  class="cp-color-input-root {className}"
>
  {#if name}
    <input type="hidden" {name} {value} />
  {/if}

  <div class="cp-input-group" data-disabled={disabled ? "true" : undefined}>
    <button
      bind:this={swatchBtnEl}
      type="button"
      data-slot="color-input-trigger"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? dialogId : undefined}
      aria-label={isEmpty ? text.emptyColor : `${text.openPicker}: ${value}`}
      {disabled}
      class="cp-input-swatch-btn"
      on:click={() => setOpen(!open)}
    >
      {#if isEmpty}
        <span class="cp-input-empty-slash" aria-hidden="true" />
      {:else}
        <span class="cp-swatch-fill" style:background-color={toSafeCssColor(value)} />
      {/if}
    </button>

    <input
      type="text"
      data-slot="color-input-field"
      aria-label={text.formatValue(outputFormat)}
      value={draft}
      {placeholder}
      {disabled}
      spellcheck="false"
      class="cp-input-field"
      on:focus={onTextFocus}
      on:input={onTextInput}
      on:blur={onTextBlur}
      on:keydown={onTextKeyDown}
    />

    {#if copyable}
      <button
        type="button"
        data-slot="color-input-copy"
        data-copied={copied ? "true" : undefined}
        aria-label={copied ? text.copied : text.copyColor}
        title={copied ? text.copied : text.copyColor}
        disabled={disabled || !value}
        class="cp-input-icon-btn"
        on:click={copy}
      >
        {#if copied}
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
            <path d="M20 6 9 17l-5-5" />
          </svg>
        {:else}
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
            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
          </svg>
        {/if}
      </button>
    {/if}

    {#if clearable && value}
      <button
        type="button"
        data-slot="color-input-clear"
        aria-label={text.clearColor}
        title={text.clearColor}
        {disabled}
        class="cp-input-icon-btn"
        on:click={clear}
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
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    {/if}
  </div>

  <span class="cp-sr-only" aria-live="polite" aria-atomic="true">{copied ? text.copied : ""}</span>

  {#if rendered}
    <div
      bind:this={panelEl}
      id={dialogId}
      role="dialog"
      dir={resolvedDir}
      aria-label={text.colorPicker}
      data-slot="popover-content"
      data-side={coords.side}
      data-closing={closing ? "true" : undefined}
      use:popoverManual
      class="cp-popover-content"
      style:top="{coords.top}px"
      style:left="{coords.left}px"
    >
      {#if variant === "chrome"}
        <ChromeColorPicker
          value={pickerValue}
          {enableAlpha}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          {contrastAgainst}
          on:change={handlePickerChange}
          onChangeEnd={handlePickerChangeEnd}
        />
      {:else if variant === "compact"}
        <CompactColorPicker
          value={pickerValue}
          {colors}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          on:change={handlePickerChange}
          onChangeEnd={handlePickerChangeEnd}
        />
      {:else if variant === "circle"}
        <CircleColorPicker
          value={pickerValue}
          {colors}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          on:change={handlePickerChange}
          onChangeEnd={handlePickerChangeEnd}
        />
      {:else if variant === "swatches"}
        <SwatchesColorPicker
          value={pickerValue}
          {groups}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          on:change={handlePickerChange}
          onChangeEnd={handlePickerChangeEnd}
        />
      {:else if variant === "slider"}
        <SliderColorPicker
          value={pickerValue}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          on:change={handlePickerChange}
          onChangeEnd={handlePickerChangeEnd}
        />
      {:else if variant === "wheel"}
        <WheelColorPicker
          value={pickerValue}
          {enableAlpha}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          {contrastAgainst}
          on:change={handlePickerChange}
          onChangeEnd={handlePickerChangeEnd}
        />
      {:else}
        <ColorPicker
          value={pickerValue}
          bind:recentColors
          {enableAlpha}
          {outputFormat}
          {theme}
          {disabled}
          {locale}
          dir={resolvedDir}
          {labels}
          {contrastAgainst}
          on:change={handlePickerChange}
          onChangeEnd={handlePickerChangeEnd}
        />
      {/if}
    </div>
  {/if}
</div>
