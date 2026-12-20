import {
  ColorController,
  type ColorFormat,
  type ColorSnapshot,
  formatSnapshot,
  isEyeDropperSupported,
  pushRecentColor,
} from "@blueheart0/color-picker-core";
import { useEffect, useMemo, useRef, useState } from "react";

export function useColorController({
  value,
  defaultValue = "#FF0000",
  enableAlpha = false,
  outputFormat = "hex",
  recentColors = [],
  onChange,
  onChangeEnd,
  onRecentColorsChange,
}: {
  value?: string;
  defaultValue?: string;
  enableAlpha?: boolean;
  outputFormat?: ColorFormat;
  recentColors?: string[];
  onChange?: (value: string, snapshot: ColorSnapshot) => void;
  onChangeEnd?: (value: string, snapshot: ColorSnapshot) => void;
  onRecentColorsChange?: (colors: string[]) => void;
}) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: the initial color is read once; later changes go through `value`
  const controller = useMemo(() => new ColorController(value ?? defaultValue), []);
  const [snap, setSnap] = useState<ColorSnapshot>(controller.snapshot);
  const [eyeDropper, setEyeDropper] = useState(false);

  const out = (s: ColorSnapshot) => formatSnapshot(s, outputFormat, enableAlpha);
  const emitted = useRef(out(controller.snapshot));

  useEffect(() => {
    setEyeDropper(isEyeDropperSupported());
  }, []);

  useEffect(() => controller.subscribe((s) => setSnap(s)), [controller]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: sync external value changes without re-running on every render
  useEffect(() => {
    if (value !== undefined && value.toUpperCase() !== emitted.current.toUpperCase()) {
      controller.setColor(value);
      emitted.current = out(controller.snapshot);
    }
  }, [value, controller]);

  const emit = () => {
    const s = controller.snapshot;
    const next = out(s);
    emitted.current = next;
    onChange?.(next, s);
  };

  const commit = () => {
    const s = controller.snapshot;
    const next = out(s);
    emitted.current = next;
    onChange?.(next, s);
    onChangeEnd?.(next, s);
    onRecentColorsChange?.(pushRecentColor(recentColors, s.hex));
  };

  return { controller, snap, eyeDropper, out, emit, commit };
}
