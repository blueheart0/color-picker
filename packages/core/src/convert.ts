export interface Rgba {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
  a: number; // 0-1
}

export interface Hsva {
  h: number; // 0-360
  s: number; // 0-1
  v: number; // 0-1
  a: number; // 0-1
}

export interface Hsla {
  h: number; // 0-360
  s: number; // 0-1
  l: number; // 0-1
  a: number; // 0-1
}

export type ColorPickerTheme = "neutral" | "ocean" | "emerald" | "amber" | "rose";
export type ColorFormat = "hex" | "rgb" | "hsl";

export const clamp = (n: number, min: number, max: number) => {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
};

export function hsvToRgb({ h, s, v, a }: Hsva): Rgba {
  const hh = (((h % 360) + 360) % 360) / 60;
  const i = Math.floor(hh);
  const f = hh - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  const [r, g, b] = (
    [
      [v, t, p],
      [q, v, p],
      [p, v, t],
      [p, q, v],
      [t, p, v],
      [v, p, q],
    ] as const
  )[i % 6];
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255), a };
}

/**
 * `hueHint` keeps the previous hue when the color is achromatic (s = 0 or v = 0),
 * so dragging to a gray point does not reset the hue slider.
 */
export function rgbToHsv({ r, g, b, a }: Rgba, hueHint = 0): Hsva {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = hueHint;
  if (d !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max, a };
}

export function hsvToHsl({ h, s, v, a }: Hsva): Hsla {
  const l = v * (1 - s / 2);
  const sl = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return { h, s: sl, l, a };
}

export function hslToHsv({ h, s, l, a }: Hsla): Hsva {
  const v = l + s * Math.min(l, 1 - l);
  const sv = v === 0 ? 0 : 2 * (1 - l / v);
  return { h: ((h % 360) + 360) % 360, s: clamp(sv, 0, 1), v: clamp(v, 0, 1), a: clamp(a, 0, 1) };
}

const hex2 = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");

export function rgbaToHex({ r, g, b, a }: Rgba, withAlpha = false): string {
  const base = `#${hex2(r)}${hex2(g)}${hex2(b)}`;
  return (withAlpha && a < 1 ? base + hex2(a * 255) : base).toUpperCase();
}

const HEX_RE = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB_RE = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*(?:[,/]\s*(\d*\.?\d+)(%?)\s*)?\)$/i;
const HSL_RE =
  /^hsla?\(\s*(-?\d*\.?\d+)(?:deg)?\s*[, ]\s*(\d*\.?\d+)%\s*[, ]\s*(\d*\.?\d+)%\s*(?:[,/]\s*(\d*\.?\d+)(%?)\s*)?\)$/i;

/** Parses `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, `hsl()` and `hsla()`. Returns null if invalid. */
export function parseColor(input: string): Rgba | null {
  const str = input.trim();
  const hex = HEX_RE.exec(str);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = h.replace(/./g, (c) => c + c);
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
  }
  const rgb = RGB_RE.exec(str);
  if (rgb) {
    const alpha = rgb[4] === undefined ? 1 : rgb[5] ? Number(rgb[4]) / 100 : Number(rgb[4]);
    return {
      r: clamp(Number(rgb[1]), 0, 255),
      g: clamp(Number(rgb[2]), 0, 255),
      b: clamp(Number(rgb[3]), 0, 255),
      a: clamp(alpha, 0, 1),
    };
  }
  const hsl = HSL_RE.exec(str);
  if (hsl) {
    const alpha = hsl[4] === undefined ? 1 : hsl[5] ? Number(hsl[4]) / 100 : Number(hsl[4]);
    return hsvToRgb(
      hslToHsv({
        h: Number(hsl[1]),
        s: clamp(Number(hsl[2]) / 100, 0, 1),
        l: clamp(Number(hsl[3]) / 100, 0, 1),
        a: clamp(alpha, 0, 1),
      }),
    );
  }
  return null;
}

export function formatRgb({ r, g, b, a }: Rgba): string {
  return a < 1 ? `rgba(${r}, ${g}, ${b}, ${Math.round(a * 100) / 100})` : `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl({ h, s, l, a }: Hsla): string {
  const hh = Math.round(h);
  const ss = Math.round(s * 100);
  const ll = Math.round(l * 100);
  return a < 1 ? `hsla(${hh}, ${ss}%, ${ll}%, ${Math.round(a * 100) / 100})` : `hsl(${hh}, ${ss}%, ${ll}%)`;
}

/** WCAG 2.1 relative luminance for an sRGB color (0..1). */
export function getRelativeLuminance({ r, g, b }: Pick<Rgba, "r" | "g" | "b">): number {
  const toLinear = (c: number) => {
    const v = clamp(c, 0, 255) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** Returns `#000000` or `#FFFFFF` for optimal readability against the given color. */
export function getContrastColor(color: string | Pick<Rgba, "r" | "g" | "b">): "#000000" | "#FFFFFF" {
  const rgb = typeof color === "string" ? parseColor(color) : color;
  if (!rgb) return "#FFFFFF";
  // Threshold tuned so vibrant mid-tones (e.g. #3B82F6, #10B981, #8B5CF6) get crisp white icons.
  return getRelativeLuminance(rgb) > 0.36 ? "#000000" : "#FFFFFF";
}

export function isSameColor(a: string, b: string, checkAlpha = false): boolean {
  const ra = parseColor(a);
  const rb = parseColor(b);
  if (!ra || !rb) return a.trim().toUpperCase() === b.trim().toUpperCase();
  if (ra.r !== rb.r || ra.g !== rb.g || ra.b !== rb.b) return false;
  return !checkAlpha || Math.round(ra.a * 255) === Math.round(rb.a * 255);
}
