import {
  ColorController,
  type ColorFormat,
  type ColorSnapshot,
  formatSnapshot,
  isEyeDropperSupported,
} from "@blueheart0/color-picker-core";
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";

export interface UseColorControllerOptions {
  modelValue: () => string | undefined;
  defaultValue: () => string;
  enableAlpha?: () => boolean;
  outputFormat?: () => ColorFormat;
  onEmit: (value: string) => void;
  onChangeEnd?: (value: string, snapshot: ColorSnapshot) => void;
}

export function useColorController(options: UseColorControllerOptions) {
  const initial = options.modelValue() ?? options.defaultValue();
  const controller = new ColorController(initial);
  const snap = shallowRef<ColorSnapshot>(controller.snapshot);
  const eyeDropper = ref(false);
  let emitted = "";

  const out = (s: ColorSnapshot) =>
    formatSnapshot(s, options.outputFormat?.() ?? "hex", options.enableAlpha?.() ?? false);

  const off = controller.subscribe((s) => {
    snap.value = s;
  });

  onMounted(() => {
    eyeDropper.value = isEyeDropperSupported();
  });
  onBeforeUnmount(off);

  emitted = out(snap.value);

  watch(options.modelValue, (v) => {
    if (v !== undefined && v.toUpperCase() !== emitted.toUpperCase()) {
      controller.setColor(v);
    }
  });

  function emitColor(): string {
    const next = out(controller.snapshot);
    emitted = next;
    options.onEmit(next);
    return next;
  }

  function commitColor(): string {
    const next = emitColor();
    options.onChangeEnd?.(next, controller.snapshot);
    return next;
  }

  return {
    controller,
    snap,
    eyeDropper,
    out,
    emitColor,
    commitColor,
  };
}
