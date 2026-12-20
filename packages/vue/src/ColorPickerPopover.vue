<script setup lang="ts">
import {
  type ColorPickerTheme,
  type ColorPickerVariant,
  computePopoverPosition,
  type PopoverAlign,
  type PopoverSide,
  type SwatchGroup,
} from "@blueheart0/color-picker-core";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import ChromeColorPicker from "./ChromeColorPicker.vue";
import CircleColorPicker from "./CircleColorPicker.vue";
import ColorPicker from "./ColorPicker.vue";
import CompactColorPicker from "./CompactColorPicker.vue";
import SliderColorPicker from "./SliderColorPicker.vue";
import SwatchesColorPicker from "./SwatchesColorPicker.vue";

let popoverSeq = 0;

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    defaultValue?: string;
    open?: boolean;
    defaultOpen?: boolean;
    variant?: ColorPickerVariant;
    enableAlpha?: boolean;
    disabled?: boolean;
    theme?: ColorPickerTheme;
    recentColors?: string[];
    colors?: readonly string[];
    groups?: readonly SwatchGroup[];
    side?: PopoverSide;
    align?: PopoverAlign;
    triggerLabel?: string;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "#336699",
    open: undefined,
    defaultOpen: false,
    variant: "default",
    enableAlpha: false,
    disabled: false,
    theme: "neutral",
    recentColors: () => [],
    colors: undefined,
    groups: undefined,
    side: "bottom",
    align: "start",
    triggerLabel: "Pick color",
  },
);

const emit = defineEmits<{
  "update:modelValue": [hex: string];
  "update:open": [open: boolean];
  "update:recentColors": [colors: string[]];
  change: [hex: string];
}>();

const dialogId = `cp-popover-${++popoverSeq}`;
const innerValue = ref(props.defaultValue);
const innerOpen = ref(props.defaultOpen);
const coords = ref<{ top: number; left: number; side: PopoverSide }>({
  top: 0,
  left: 0,
  side: props.side,
});
const triggerRef = ref<HTMLButtonElement>();
const panelRef = ref<HTMLDivElement>();

const currentValue = computed(() => props.modelValue ?? innerValue.value);
const isOpen = computed(() => props.open ?? innerOpen.value);

function setOpen(next: boolean, restoreFocus = false) {
  if (props.open === undefined) innerOpen.value = next;
  emit("update:open", next);
  if (!next && restoreFocus) triggerRef.value?.focus();
}

function handleChange(hex: string) {
  if (props.modelValue === undefined) innerValue.value = hex;
  emit("update:modelValue", hex);
  emit("change", hex);
}

function handleRecentColors(next: string[]) {
  emit("update:recentColors", next);
}

function updatePosition() {
  const triggerEl = triggerRef.value;
  const panelEl = panelRef.value;
  if (!triggerEl || !panelEl) return;
  coords.value = computePopoverPosition(
    triggerEl.getBoundingClientRect(),
    { width: panelEl.offsetWidth || 256, height: panelEl.offsetHeight || 280 },
    { width: window.innerWidth, height: window.innerHeight },
    { side: props.side, align: props.align },
  );
}

function onPointerDown(e: PointerEvent) {
  const target = e.target as Node | null;
  if (!target) return;
  if (panelRef.value?.contains(target) || triggerRef.value?.contains(target)) return;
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
      hidePanelPopover(panelRef.value);
      return;
    }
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
      hidePanelPopover(panelEl);
    });
  },
  { immediate: true },
);

watch([() => props.side, () => props.align], () => {
  if (isOpen.value) updatePosition();
});

onBeforeUnmount(() => {
  detachListeners();
  hidePanelPopover(panelRef.value);
});
</script>

<template>
  <div class="cp-popover-root">
    <button
      ref="triggerRef"
      type="button"
      data-slot="popover-trigger"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? dialogId : undefined"
      :aria-label="`${triggerLabel}: ${currentValue}`"
      :disabled="disabled"
      class="cp-popover-trigger"
      @click="setOpen(!isOpen)"
    >
      <span class="cp-popover-trigger-swatch">
        <span class="cp-swatch-fill" :style="{ background: currentValue }" />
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
      v-if="isOpen"
      ref="panelRef"
      :id="dialogId"
      role="dialog"
      :aria-label="triggerLabel"
      data-slot="popover-content"
      :data-side="coords.side"
      class="cp-popover-content"
      :style="{ top: `${coords.top}px`, left: `${coords.left}px` }"
    >
      <slot>
        <ChromeColorPicker
          v-if="variant === 'chrome'"
          :model-value="currentValue"
          :enable-alpha="enableAlpha"
          :theme="theme"
          :disabled="disabled"
          @update:model-value="handleChange"
        />
        <CompactColorPicker
          v-else-if="variant === 'compact'"
          :model-value="currentValue"
          :colors="colors"
          :theme="theme"
          :disabled="disabled"
          @update:model-value="handleChange"
        />
        <CircleColorPicker
          v-else-if="variant === 'circle'"
          :model-value="currentValue"
          :colors="colors"
          :theme="theme"
          :disabled="disabled"
          @update:model-value="handleChange"
        />
        <SwatchesColorPicker
          v-else-if="variant === 'swatches'"
          :model-value="currentValue"
          :groups="groups"
          :theme="theme"
          :disabled="disabled"
          @update:model-value="handleChange"
        />
        <SliderColorPicker
          v-else-if="variant === 'slider'"
          :model-value="currentValue"
          :theme="theme"
          :disabled="disabled"
          @update:model-value="handleChange"
        />
        <ColorPicker
          v-else
          :model-value="currentValue"
          :enable-alpha="enableAlpha"
          :theme="theme"
          :disabled="disabled"
          :recent-colors="recentColors"
          @update:model-value="handleChange"
          @update:recent-colors="handleRecentColors"
        />
      </slot>
    </div>
  </div>
</template>
