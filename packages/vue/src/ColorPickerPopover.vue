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
  getLabels,
  getLocaleDirection,
  type PopoverAlign,
  type PopoverSide,
  type SwatchGroup,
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

const FOCUSABLE_SELECTOR =
  'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"]), [role="slider"]:not([aria-disabled="true"])';
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    open?: boolean;
    defaultOpen?: boolean;
    variant?: ColorPickerVariant;
    enableAlpha?: boolean;
    outputFormat?: ColorFormat;
    disabled?: boolean;
    theme?: ColorPickerTheme;
    recentColors?: string[];
    colors?: readonly string[];
    groups?: readonly SwatchGroup[];
    side?: PopoverSide;
    align?: PopoverAlign;
    triggerLabel?: string;
    locale?: ColorPickerLocale;
    dir?: ColorPickerDirection;
    labels?: Partial<ColorPickerLabels>;
    contrastAgainst?: string;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#336699",
    open: undefined,
    defaultOpen: false,
    variant: "default",
    enableAlpha: false,
    outputFormat: "hex",
    disabled: false,
    theme: "neutral",
    recentColors: () => [],
    colors: undefined,
    groups: undefined,
    side: "bottom",
    align: "start",
    triggerLabel: undefined,
    locale: "en",
    dir: undefined,
    labels: undefined,
    contrastAgainst: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  "update:open": [open: boolean];
  "update:recentColors": [colors: string[]];
  change: [value: string];
  changeEnd: [value: string, snapshot: ColorSnapshot];
}>();

const dialogId = useDialogId("cp-popover");
const innerValue = ref(props.defaultValue);
const innerOpen = ref(props.defaultOpen);
const coords = ref<{ top: number; left: number; side: PopoverSide }>({
  top: 0,
  left: 0,
  side: props.side,
});
const triggerRef = ref<HTMLButtonElement>();
const panelRef = ref<HTMLDivElement>();

const l = computed(() => getLabels(props.locale, props.labels));
const resolvedDir = computed(() => props.dir ?? (getLocaleDirection(props.locale) === "rtl" ? "rtl" : undefined));
const resolvedLabel = computed(() => props.triggerLabel ?? l.value.colorPicker);
const currentValue = computed(() => props.modelValue ?? innerValue.value);
const isOpen = computed(() => props.open ?? innerOpen.value);
const rendered = ref(isOpen.value);
const closing = ref(false);
let closeTimer: ReturnType<typeof setTimeout> | undefined;
let closeCleanup: (() => void) | undefined;

function cancelClose() {
  if (closeTimer !== undefined) {
    clearTimeout(closeTimer);
    closeTimer = undefined;
  }
  closeCleanup?.();
  closeCleanup = undefined;
  closing.value = false;
}

function setOpen(next: boolean, restoreFocus = false) {
  if (props.open === undefined) innerOpen.value = next;
  emit("update:open", next);
  if (!next && restoreFocus) triggerRef.value?.focus();
}

function handleChange(value: string) {
  if (props.modelValue === undefined) innerValue.value = value;
  emit("update:modelValue", value);
  emit("change", value);
}

function handleChangeEnd(value: string, snapshot: ColorSnapshot) {
  emit("changeEnd", value, snapshot);
}

function handleRecentColors(next: string[]) {
  emit("update:recentColors", next);
}

function updatePosition() {
  const triggerEl = triggerRef.value;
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
  if (panelRef.value?.contains(target) || triggerRef.value?.contains(target)) return;
  setOpen(false);
}

function onFocusOut(e: FocusEvent) {
  const target = e.relatedTarget;
  if (!isOpen.value || !(target instanceof Node)) return;
  if (triggerRef.value?.contains(target) || panelRef.value?.contains(target)) return;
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

watch(
  isOpen,
  async (open, _prev, onCleanup) => {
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
    if (panelEl) {
      const firstFocusable = panelEl.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (firstFocusable ?? panelEl).focus();
    }
    attachListeners();
    onCleanup(() => {
      detachListeners();
    });
  },
  { immediate: true },
);

watch([() => props.side, () => props.align, resolvedDir], () => {
  if (isOpen.value) updatePosition();
});

onBeforeUnmount(() => {
  cancelClose();
  detachListeners();
  hidePanelPopover(panelRef.value);
});
</script>

<template>
  <div :dir="resolvedDir" class="cp-popover-root" @focusout="onFocusOut">
    <button
      ref="triggerRef"
      type="button"
      data-slot="popover-trigger"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? dialogId : undefined"
      :aria-label="`${resolvedLabel}: ${currentValue}`"
      :disabled="disabled"
      class="cp-popover-trigger"
      @click="setOpen(!isOpen)"
    >
      <span class="cp-popover-trigger-swatch">
        <span class="cp-swatch-fill" :style="{ backgroundColor: toSafeCssColor(currentValue) }" />
      </span>
      <span>{{ currentValue.toUpperCase() }}</span>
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

    <div
      v-if="rendered"
      ref="panelRef"
      :id="dialogId"
      role="dialog"
      tabindex="-1"
      :dir="resolvedDir"
      :aria-label="resolvedLabel"
      data-slot="popover-content"
      :data-side="coords.side"
      :data-closing="closing ? 'true' : undefined"
      class="cp-popover-content"
      :style="{ top: `${coords.top}px`, left: `${coords.left}px` }"
    >
      <slot>
        <ChromeColorPicker
          v-if="variant === 'chrome'"
          :model-value="currentValue"
          :enable-alpha="enableAlpha"
          :output-format="outputFormat"
          :theme="theme"
          :disabled="disabled"
          :locale="locale"
          :dir="resolvedDir"
          :labels="labels"
          :contrast-against="contrastAgainst"
          @update:model-value="handleChange"
          @change-end="handleChangeEnd"
        />
        <CompactColorPicker
          v-else-if="variant === 'compact'"
          :model-value="currentValue"
          :colors="colors"
          :output-format="outputFormat"
          :theme="theme"
          :disabled="disabled"
          :locale="locale"
          :dir="resolvedDir"
          :labels="labels"
          @update:model-value="handleChange"
          @change-end="handleChangeEnd"
        />
        <CircleColorPicker
          v-else-if="variant === 'circle'"
          :model-value="currentValue"
          :colors="colors"
          :output-format="outputFormat"
          :theme="theme"
          :disabled="disabled"
          :locale="locale"
          :dir="resolvedDir"
          :labels="labels"
          @update:model-value="handleChange"
          @change-end="handleChangeEnd"
        />
        <SwatchesColorPicker
          v-else-if="variant === 'swatches'"
          :model-value="currentValue"
          :groups="groups"
          :output-format="outputFormat"
          :theme="theme"
          :disabled="disabled"
          :locale="locale"
          :dir="resolvedDir"
          :labels="labels"
          @update:model-value="handleChange"
          @change-end="handleChangeEnd"
        />
        <SliderColorPicker
          v-else-if="variant === 'slider'"
          :model-value="currentValue"
          :output-format="outputFormat"
          :theme="theme"
          :disabled="disabled"
          :locale="locale"
          :dir="resolvedDir"
          :labels="labels"
          @update:model-value="handleChange"
          @change-end="handleChangeEnd"
        />
        <WheelColorPicker
          v-else-if="variant === 'wheel'"
          :model-value="currentValue"
          :enable-alpha="enableAlpha"
          :output-format="outputFormat"
          :theme="theme"
          :disabled="disabled"
          :locale="locale"
          :dir="resolvedDir"
          :labels="labels"
          :contrast-against="contrastAgainst"
          @update:model-value="handleChange"
          @change-end="handleChangeEnd"
        />
        <ColorPicker
          v-else
          :model-value="currentValue"
          :enable-alpha="enableAlpha"
          :output-format="outputFormat"
          :theme="theme"
          :disabled="disabled"
          :recent-colors="recentColors"
          :locale="locale"
          :dir="resolvedDir"
          :labels="labels"
          :contrast-against="contrastAgainst"
          @update:model-value="handleChange"
          @update:recent-colors="handleRecentColors"
          @change-end="handleChangeEnd"
        />
      </slot>
    </div>
  </div>
</template>
