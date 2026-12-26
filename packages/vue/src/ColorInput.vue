<script setup lang="ts">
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
  type SwatchGroup,
  snapshotFrom,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import ChromeColorPicker from "./ChromeColorPicker.vue";
import CircleColorPicker from "./CircleColorPicker.vue";
import ColorPicker from "./ColorPicker.vue";
import CompactColorPicker from "./CompactColorPicker.vue";
import SliderColorPicker from "./SliderColorPicker.vue";
import SwatchesColorPicker from "./SwatchesColorPicker.vue";
import { useDialogId } from "./useDialogId";
import WheelColorPicker from "./WheelColorPicker.vue";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    name?: string;
    allowEmpty?: boolean;
    clearable?: boolean;
    copyable?: boolean;
    placeholder?: string;
    variant?: ColorPickerVariant;
    outputFormat?: ColorFormat;
    enableAlpha?: boolean;
    locale?: ColorPickerLocale;
    dir?: ColorPickerDirection;
    labels?: Partial<ColorPickerLabels>;
    contrastAgainst?: string;
    theme?: ColorPickerTheme;
    disabled?: boolean;
    recentColors?: string[];
    colors?: readonly string[];
    groups?: readonly SwatchGroup[];
    side?: PopoverSide;
    align?: PopoverAlign;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "",
    name: undefined,
    allowEmpty: false,
    clearable: false,
    copyable: false,
    placeholder: undefined,
    variant: "chrome",
    outputFormat: "hex",
    enableAlpha: false,
    locale: "en",
    dir: undefined,
    labels: undefined,
    contrastAgainst: undefined,
    theme: "neutral",
    disabled: false,
    recentColors: () => [],
    colors: undefined,
    groups: undefined,
    side: "bottom",
    align: "start",
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  "update:recentColors": [colors: string[]];
  change: [value: string];
  changeEnd: [value: string, snapshot: ColorSnapshot];
}>();

const dialogId = useDialogId("cp-input-popover");
const l = computed(() => getLabels(props.locale, props.labels));
const resolvedDir = computed(() => props.dir ?? (getLocaleDirection(props.locale) === "rtl" ? "rtl" : undefined));
const resolvedPlaceholder = computed(() => props.placeholder ?? l.value.emptyColor);

const innerValue = ref(props.defaultValue);
const currentValue = computed(() => props.modelValue ?? innerValue.value);
const textDraft = ref(currentValue.value);
let textFocused = false;

const isOpen = ref(false);
const rendered = ref(false);
const closing = ref(false);
let closeTimer: ReturnType<typeof setTimeout> | undefined;
let closeCleanup: (() => void) | undefined;
const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

function cancelClose() {
  if (closeTimer !== undefined) {
    clearTimeout(closeTimer);
    closeTimer = undefined;
  }
  closeCleanup?.();
  closeCleanup = undefined;
  closing.value = false;
}

const coords = ref<{ top: number; left: number; side: PopoverSide }>({
  top: 0,
  left: 0,
  side: props.side,
});
const rootRef = ref<HTMLDivElement>();
const swatchBtnRef = ref<HTMLButtonElement>();
const panelRef = ref<HTMLDivElement>();

const pickerValue = computed(() => {
  if (currentValue.value && parseColor(currentValue.value)) return currentValue.value;
  return "#336699";
});

watch(currentValue, (next) => {
  if (!textFocused) textDraft.value = next;
});

function emitValue(next: string) {
  if (props.modelValue === undefined) innerValue.value = next;
  emit("update:modelValue", next);
  emit("change", next);
}

function handlePickerChange(value: string) {
  emitValue(value);
  if (!textFocused) textDraft.value = value;
}

function handlePickerChangeEnd(value: string, snapshot: ColorSnapshot) {
  emit("changeEnd", value, snapshot);
}

function handleRecentColors(next: string[]) {
  emit("update:recentColors", next);
}

function onTextFocus() {
  textFocused = true;
}

function onTextInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  textDraft.value = raw;
  const trimmed = raw.trim();
  if (trimmed === "" && props.allowEmpty) {
    emitValue("");
    return;
  }
  const rgba = parseColor(trimmed);
  if (rgba) {
    const formatted = formatSnapshot(snapshotFrom(rgbToHsv(rgba)), props.outputFormat, props.enableAlpha);
    emitValue(formatted);
  }
}

function onTextBlur() {
  textFocused = false;
  textDraft.value = currentValue.value;
}

function onTextEnter() {
  textFocused = false;
  const trimmed = textDraft.value.trim();
  if (trimmed === "" && props.allowEmpty) {
    emitValue("");
    return;
  }
  const rgba = parseColor(trimmed);
  if (rgba) {
    const snap = snapshotFrom(rgbToHsv(rgba));
    const formatted = formatSnapshot(snap, props.outputFormat, props.enableAlpha);
    emitValue(formatted);
    textDraft.value = formatted;
    emit("changeEnd", formatted, snap);
  } else {
    textDraft.value = currentValue.value;
  }
}

function clearColor() {
  if (props.disabled) return;
  textDraft.value = "";
  emitValue("");
}

async function copyColor() {
  if (props.disabled || !currentValue.value) return;
  try {
    await navigator.clipboard?.writeText(currentValue.value);
    copied.value = true;
    if (copiedTimer) clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      copied.value = false;
    }, 1500);
  } catch {
    // Clipboard API unavailable or permission denied.
  }
}

function setOpen(next: boolean, restoreFocus = false) {
  if (props.disabled && next) return;
  isOpen.value = next;
  if (!next && restoreFocus) swatchBtnRef.value?.focus();
}

function updatePosition() {
  const triggerEl = swatchBtnRef.value;
  const panelEl = panelRef.value;
  if (!triggerEl || !panelEl) return;
  const effectiveDir: ColorPickerDirection =
    resolvedDir.value ?? (getComputedStyle(triggerEl).direction === "rtl" ? "rtl" : "ltr");
  coords.value = computePopoverPosition(
    triggerEl.getBoundingClientRect(),
    { width: panelEl.offsetWidth || 256, height: panelEl.offsetHeight || 280 },
    { width: window.innerWidth, height: window.innerHeight },
    { side: props.side, align: props.align, dir: effectiveDir },
  );
}

function onPointerDown(e: PointerEvent) {
  const target = e.target as Node | null;
  if (!target) return;
  if (panelRef.value?.contains(target) || swatchBtnRef.value?.contains(target)) return;
  setOpen(false);
}

function onFocusOut(e: FocusEvent) {
  const target = e.relatedTarget;
  if (!isOpen.value || !(target instanceof Node)) return;
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) return;
  setOpen(false);
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape") {
    e.preventDefault();
    setOpen(false, true);
  }
}

let listenersAttached = false;
function attachListeners() {
  if (listenersAttached) return;
  listenersAttached = true;
  window.addEventListener("pointerdown", onPointerDown, true);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", updatePosition);
  window.addEventListener("scroll", updatePosition, true);
}

function detachListeners() {
  if (!listenersAttached) return;
  listenersAttached = false;
  window.removeEventListener("pointerdown", onPointerDown, true);
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("resize", updatePosition);
  window.removeEventListener("scroll", updatePosition, true);
}

function hidePanelPopover(el: HTMLDivElement | undefined) {
  if (el && typeof el.hidePopover === "function") {
    try {
      el.hidePopover();
    } catch {
      // Already hidden.
    }
  }
}

watch(isOpen, async (open, _prev, onCleanup) => {
  if (!open) {
    detachListeners();
    if (!rendered.value) return;
    const panelEl = panelRef.value;
    if (!panelEl || typeof panelEl.getAnimations !== "function") {
      cancelClose();
      rendered.value = false;
      hidePanelPopover(panelEl);
      return;
    }
    cancelClose();
    closing.value = true;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      cancelClose();
      rendered.value = false;
      hidePanelPopover(panelEl);
    };
    const onAnimationEnd = (e: AnimationEvent) => {
      if (e.target === panelEl) finish();
    };
    panelEl.addEventListener("animationend", onAnimationEnd);
    closeTimer = setTimeout(finish, 200);
    closeCleanup = () => panelEl.removeEventListener("animationend", onAnimationEnd);
    return;
  }
  cancelClose();
  rendered.value = true;
  await nextTick();
  if (!isOpen.value) return;
  const panelEl = panelRef.value;
  if (panelEl && typeof panelEl.showPopover === "function") {
    panelEl.setAttribute("popover", "manual");
    try {
      panelEl.showPopover();
    } catch {
      // Already open.
    }
  }
  updatePosition();
  attachListeners();
  onCleanup(() => {
    detachListeners();
  });
});

watch([() => props.side, () => props.align, resolvedDir], () => {
  if (isOpen.value) updatePosition();
});

onBeforeUnmount(() => {
  if (copiedTimer) clearTimeout(copiedTimer);
  cancelClose();
  detachListeners();
  hidePanelPopover(panelRef.value);
});
</script>

<template>
  <div
    ref="rootRef"
    data-slot="color-input"
    :data-theme="theme"
    :data-disabled="disabled ? 'true' : undefined"
    :dir="resolvedDir"
    class="cp-color-input-root"
    @focusout="onFocusOut"
  >
    <input v-if="name" type="hidden" :name="name" :value="currentValue" />

    <div class="cp-input-group" :data-disabled="disabled ? 'true' : undefined">
      <button
        ref="swatchBtnRef"
        type="button"
        data-slot="color-input-trigger"
        aria-haspopup="dialog"
        :aria-expanded="isOpen"
        :aria-controls="isOpen ? dialogId : undefined"
        :aria-label="l.openPicker"
        :disabled="disabled"
        class="cp-input-swatch-btn"
        @click="setOpen(!isOpen)"
      >
        <span v-if="currentValue" class="cp-swatch-fill" :style="{ backgroundColor: toSafeCssColor(currentValue) }" />
        <span v-else class="cp-input-empty-slash" aria-hidden="true" />
      </button>

      <input
        type="text"
        data-slot="color-input-field"
        class="cp-input-field"
        :value="textDraft"
        :placeholder="resolvedPlaceholder"
        :disabled="disabled"
        :aria-label="l.formatValue(outputFormat)"
        spellcheck="false"
        @focus="onTextFocus"
        @input="onTextInput"
        @blur="onTextBlur"
        @keydown.enter="onTextEnter"
      />

      <button
        v-if="copyable && currentValue"
        type="button"
        data-slot="color-input-copy"
        :data-copied="copied ? 'true' : undefined"
        class="cp-input-icon-btn"
        :aria-label="copied ? l.copied : l.copyColor"
        :title="copied ? l.copied : l.copyColor"
        :disabled="disabled"
        @click="copyColor"
      >
        <svg
          v-if="copied"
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
        <svg
          v-else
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
      </button>

      <button
        v-if="clearable && currentValue"
        type="button"
        data-slot="color-input-clear"
        class="cp-input-icon-btn"
        :aria-label="l.clearColor"
        :title="l.clearColor"
        :disabled="disabled"
        @click="clearColor"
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
    </div>

    <span class="cp-sr-only" aria-live="polite" aria-atomic="true">{{ copied ? l.copied : "" }}</span>

    <div
      v-if="rendered"
      ref="panelRef"
      :id="dialogId"
      role="dialog"
      :dir="resolvedDir"
      :aria-label="l.colorPicker"
      data-slot="popover-content"
      :data-side="coords.side"
      :data-closing="closing ? 'true' : undefined"
      class="cp-popover-content"
      :style="{ top: `${coords.top}px`, left: `${coords.left}px` }"
    >
      <ChromeColorPicker
        v-if="variant === 'chrome'"
        :model-value="pickerValue"
        :enable-alpha="enableAlpha"
        :output-format="outputFormat"
        :theme="theme"
        :disabled="disabled"
        :locale="locale"
        :dir="resolvedDir"
        :labels="labels"
        :contrast-against="contrastAgainst"
        @update:model-value="handlePickerChange"
        @change-end="handlePickerChangeEnd"
      />
      <CompactColorPicker
        v-else-if="variant === 'compact'"
        :model-value="pickerValue"
        :colors="colors"
        :output-format="outputFormat"
        :theme="theme"
        :disabled="disabled"
        :locale="locale"
        :dir="resolvedDir"
        :labels="labels"
        @update:model-value="handlePickerChange"
        @change-end="handlePickerChangeEnd"
      />
      <CircleColorPicker
        v-else-if="variant === 'circle'"
        :model-value="pickerValue"
        :colors="colors"
        :output-format="outputFormat"
        :theme="theme"
        :disabled="disabled"
        :locale="locale"
        :dir="resolvedDir"
        :labels="labels"
        @update:model-value="handlePickerChange"
        @change-end="handlePickerChangeEnd"
      />
      <SwatchesColorPicker
        v-else-if="variant === 'swatches'"
        :model-value="pickerValue"
        :groups="groups"
        :output-format="outputFormat"
        :theme="theme"
        :disabled="disabled"
        :locale="locale"
        :dir="resolvedDir"
        :labels="labels"
        @update:model-value="handlePickerChange"
        @change-end="handlePickerChangeEnd"
      />
      <SliderColorPicker
        v-else-if="variant === 'slider'"
        :model-value="pickerValue"
        :output-format="outputFormat"
        :theme="theme"
        :disabled="disabled"
        :locale="locale"
        :dir="resolvedDir"
        :labels="labels"
        @update:model-value="handlePickerChange"
        @change-end="handlePickerChangeEnd"
      />
      <WheelColorPicker
        v-else-if="variant === 'wheel'"
        :model-value="pickerValue"
        :enable-alpha="enableAlpha"
        :output-format="outputFormat"
        :theme="theme"
        :disabled="disabled"
        :locale="locale"
        :dir="resolvedDir"
        :labels="labels"
        :contrast-against="contrastAgainst"
        @update:model-value="handlePickerChange"
        @change-end="handlePickerChangeEnd"
      />
      <ColorPicker
        v-else
        :model-value="pickerValue"
        :enable-alpha="enableAlpha"
        :output-format="outputFormat"
        :theme="theme"
        :disabled="disabled"
        :recent-colors="recentColors"
        :locale="locale"
        :dir="resolvedDir"
        :labels="labels"
        :contrast-against="contrastAgainst"
        @update:model-value="handlePickerChange"
        @update:recent-colors="handleRecentColors"
        @change-end="handlePickerChangeEnd"
      />
    </div>
  </div>
</template>
