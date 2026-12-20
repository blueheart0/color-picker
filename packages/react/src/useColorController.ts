import {
  ColorController,
  type ColorSnapshot,
  isEyeDropperSupported,
  pushRecentColor,
} from "@blueheart0/color-picker-core";
import { useEffect, useMemo, useRef, useState } from "react";

export function useColorController({
  value,
  defaultValue = "#FF0000",
  enableAlpha = false,
  recentColors = [],
  onChange,
  onRecentColorsChange,
}: {
  value?: string;
  defaultValue?: string;
  enableAlpha?: boolean;
  recentColors?: string[];
  onChange?: (hex: string) => void;
  onRecentColorsChange?: (colors: string[]) => void;
}) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: the initial color is read once; later changes go through `value`
  const controller = useMemo(() => new ColorController(value ?? defaultValue), []);
  const [snap, setSnap] = useState<ColorSnapshot>(controller.snapshot);
  const [eyeDropper, setEyeDropper] = useState(false);
  const emitted = useRef(enableAlpha ? controller.snapshot.hexa : controller.snapshot.hex);

  const out = (s: ColorSnapshot) => (enableAlpha ? s.hexa : s.hex);

  useEffect(() => {
    setEyeDropper(isEyeDropperSupported());
  }, []);

  useEffect(() => controller.subscribe((s) => setSnap(s)), [controller]);

  useEffect(() => {
    if (value !== undefined && value.toUpperCase() !== emitted.current.toUpperCase()) {
      controller.setColor(value);
    }
  }, [value, controller]);

  const emit = () => {
    const next = out(controller.snapshot);
    emitted.current = next;
    onChange?.(next);
  };

  const commit = () => {
    emit();
    onRecentColorsChange?.(pushRecentColor(recentColors, controller.snapshot.hex));
  };

  return { controller, snap, eyeDropper, out, emit, commit };
}
