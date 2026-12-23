import { clamp, hsvToRgb, rgbaToHex } from "./convert";
import type { ColorPickerDirection } from "./i18n";

export type ColorPickerVariant = "default" | "chrome" | "compact" | "circle" | "swatches" | "slider" | "wheel";
export type PopoverSide = "bottom" | "top";
export type PopoverAlign = "start" | "center" | "end";

export interface SwatchGroup {
  name: string;
  colors: readonly string[];
}

export const COMPACT_PALETTE: readonly string[] = [
  "#000000",
  "#4B5563",
  "#9CA3AF",
  "#D1D5DB",
  "#F3F4F6",
  "#FFFFFF",
  "#EF4444",
  "#F97316",
  "#F59E0B",
  "#84CC16",
  "#10B981",
  "#06B6D4",
  "#0EA5E9",
  "#3B82F6",
  "#6366F1",
  "#8B5CF6",
  "#A855F7",
  "#EC4899",
  "#F43F5E",
  "#78350F",
  "#065F46",
  "#1E3A8A",
  "#4C1D95",
  "#831843",
];

export const CIRCLE_PALETTE: readonly string[] = [
  "#EF4444",
  "#F97316",
  "#F59E0B",
  "#EAB308",
  "#84CC16",
  "#22C55E",
  "#10B981",
  "#06B6D4",
  "#0EA5E9",
  "#3B82F6",
  "#6366F1",
  "#8B5CF6",
  "#EC4899",
  "#64748B",
];

export const SWATCH_GROUPS: readonly SwatchGroup[] = [
  { name: "Slate", colors: ["#F1F5F9", "#CBD5E1", "#64748B", "#334155", "#0F172A"] },
  { name: "Red", colors: ["#FEE2E2", "#FCA5A5", "#EF4444", "#B91C1C", "#7F1D1D"] },
  { name: "Amber", colors: ["#FEF3C7", "#FCD34D", "#F59E0B", "#B45309", "#78350F"] },
  { name: "Emerald", colors: ["#D1FAE5", "#6EE7B7", "#10B981", "#047857", "#064E3B"] },
  { name: "Cyan", colors: ["#CFFAFE", "#67E8F9", "#06B6D4", "#0E7490", "#164E63"] },
  { name: "Blue", colors: ["#DBEAFE", "#93C5FD", "#3B82F6", "#1D4ED8", "#1E3A8A"] },
  { name: "Violet", colors: ["#EDE9FE", "#C4B5FD", "#8B5CF6", "#6D28D9", "#4C1D95"] },
  { name: "Rose", colors: ["#FFE4E6", "#FDA4AF", "#F43F5E", "#BE123C", "#881337"] },
];

const SLIDER_STOPS: readonly { s: number; v: number }[] = [
  { s: 0.2, v: 0.96 },
  { s: 0.45, v: 0.9 },
  { s: 0.72, v: 0.8 },
  { s: 0.88, v: 0.65 },
  { s: 0.92, v: 0.48 },
  { s: 0.94, v: 0.3 },
];

/** Returns 6 tint/shade chips derived from the given hue (0-360). */
export function getSliderSwatches(hue: number): { hex: string; s: number; v: number }[] {
  const h = ((hue % 360) + 360) % 360;
  return SLIDER_STOPS.map(({ s, v }) => ({
    s,
    v,
    hex: rgbaToHex(hsvToRgb({ h, s, v, a: 1 })),
  }));
}

export interface RectLike {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface PopoverPositionOptions {
  side?: PopoverSide;
  align?: PopoverAlign;
  dir?: ColorPickerDirection;
  sideOffset?: number;
  collisionPadding?: number;
}

/** Computes viewport-safe fixed coordinates for a color picker popover panel. */
export function computePopoverPosition(
  trigger: RectLike,
  panel: { width: number; height: number },
  viewport: { width: number; height: number },
  options: PopoverPositionOptions = {},
): { top: number; left: number; side: PopoverSide } {
  const preferredSide = options.side ?? "bottom";
  const align = options.align ?? "start";
  const offset = options.sideOffset ?? 6;
  const pad = options.collisionPadding ?? 8;

  const fitsBottom = trigger.bottom + offset + panel.height + pad <= viewport.height;
  const fitsTop = trigger.top - offset - panel.height - pad >= 0;

  let side: PopoverSide = preferredSide;
  if (preferredSide === "bottom" && !fitsBottom && fitsTop) side = "top";
  else if (preferredSide === "top" && !fitsTop && fitsBottom) side = "bottom";

  const rawTop = side === "bottom" ? trigger.bottom + offset : trigger.top - offset - panel.height;
  const isRtl = options.dir === "rtl";
  let rawLeft = isRtl ? trigger.right - panel.width : trigger.left;
  if (align === "center") rawLeft = trigger.left + (trigger.width - panel.width) / 2;
  else if (align === "end") rawLeft = isRtl ? trigger.left : trigger.right - panel.width;

  const maxLeft = Math.max(pad, viewport.width - panel.width - pad);
  const maxTop = Math.max(pad, viewport.height - panel.height - pad);

  return {
    top: clamp(rawTop, pad, maxTop),
    left: clamp(rawLeft, pad, maxLeft),
    side,
  };
}
