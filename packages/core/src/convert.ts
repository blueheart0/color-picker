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

export interface Oklcha {
  l: number; // 0-1
  c: number; // 0-0.4
  h: number; // 0-360
  a: number; // 0-1
}

export type ContrastLevel = "AAA" | "AA" | "AA Large" | "Fail";

export interface ContrastReport {
  ratio: number;
  level: ContrastLevel;
  aa: boolean;
  aaLarge: boolean;
  aaa: boolean;
}

export type ColorPickerTheme = "neutral" | "ocean" | "emerald" | "amber" | "rose";
export type ColorFormat = "hex" | "rgb" | "hsl" | "oklch";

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
const OKLCH_RE = /^oklch\(\s*(\d*\.?\d+)(%?)\s+(\d*\.?\d+)\s+(-?\d*\.?\d+)(?:deg)?\s*(?:\/\s*(\d*\.?\d+)(%?)\s*)?\)$/i;

const srgbToLinear = (c: number) => {
  const v = clamp(c, 0, 255) / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

const linearToSrgb = (v: number) => {
  const c = clamp(v, 0, 1);
  return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
};

/** Converts sRGBA to OKLCH using Björn Ottosson's Oklab matrices. */
export function rgbToOklch({ r, g, b, a }: Rgba, hueHint = 0): Oklcha {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l_ = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m_ = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s_ = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const lRoot = Math.cbrt(l_);
  const mRoot = Math.cbrt(m_);
  const sRoot = Math.cbrt(s_);

  const L = 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot;
  const labA = 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot;
  const labB = 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot;

  const C = Math.hypot(labA, labB);
  const H = C < 1e-6 ? ((hueHint % 360) + 360) % 360 : ((Math.atan2(labB, labA) * 180) / Math.PI + 360) % 360;

  return { l: clamp(L, 0, 1), c: clamp(C, 0, 0.4), h: H, a: clamp(a, 0, 1) };
}

/** Converts OKLCH to sRGBA (gamut-clamped to sRGB). */
export function oklchToRgb({ l, c, h, a }: Oklcha): Rgba {
  const L = clamp(l, 0, 1);
  const C = clamp(c, 0, 0.4);
  const rad = ((((h % 360) + 360) % 360) * Math.PI) / 180;
  const labA = C * Math.cos(rad);
  const labB = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * labA + 0.2158037573 * labB;
  const m_ = L - 0.1055613458 * labA - 0.0638541728 * labB;
  const s_ = L - 0.0894841775 * labA - 1.291485548 * labB;

  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;

  const lr = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const lg = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const lb = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

  return {
    r: Math.round(linearToSrgb(lr) * 255),
    g: Math.round(linearToSrgb(lg) * 255),
    b: Math.round(linearToSrgb(lb) * 255),
    a: clamp(a, 0, 1),
  };
}

/** Parses `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, `hsl()`, `hsla()`, `oklch()`, and `transparent`. */
export function parseColor(input: string): Rgba | null {
  const str = input.trim();
  if (str.toLowerCase() === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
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
  const oklch = OKLCH_RE.exec(str);
  if (oklch) {
    const lVal = oklch[2] ? Number(oklch[1]) / 100 : Number(oklch[1]);
    const alpha = oklch[5] === undefined ? 1 : oklch[6] ? Number(oklch[5]) / 100 : Number(oklch[5]);
    return oklchToRgb({
      l: clamp(lVal, 0, 1),
      c: clamp(Number(oklch[3]), 0, 0.4),
      h: Number(oklch[4]),
      a: clamp(alpha, 0, 1),
    });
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

export function formatOklch({ l, c, h, a }: Oklcha): string {
  const ll = Math.round(clamp(l, 0, 1) * 1000) / 1000;
  const cc = Math.round(clamp(c, 0, 0.4) * 1000) / 1000;
  const hh = Math.round((((h % 360) + 360) % 360) * 10) / 10;
  return a < 1 ? `oklch(${ll} ${cc} ${hh} / ${Math.round(a * 100) / 100})` : `oklch(${ll} ${cc} ${hh})`;
}

/** WCAG 2.1 relative luminance for an sRGB color (0..1). */
export function getRelativeLuminance({ r, g, b }: Pick<Rgba, "r" | "g" | "b">): number {
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

/** WCAG 2.1 contrast ratio between two colors (1..21). Returns null if either string is invalid. */
export function getContrastRatio(
  foreground: string | Pick<Rgba, "r" | "g" | "b">,
  background: string | Pick<Rgba, "r" | "g" | "b">,
): number | null {
  const fg = typeof foreground === "string" ? parseColor(foreground) : foreground;
  const bg = typeof background === "string" ? parseColor(background) : background;
  if (!fg || !bg) return null;
  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

/** Evaluates WCAG 2.1 contrast compliance between foreground and background colors. */
export function getContrastReport(
  foreground: string | Pick<Rgba, "r" | "g" | "b">,
  background: string | Pick<Rgba, "r" | "g" | "b">,
): ContrastReport | null {
  const ratio = getContrastRatio(foreground, background);
  if (ratio === null) return null;
  const aaa = ratio >= 7;
  const aa = ratio >= 4.5;
  const aaLarge = ratio >= 3;
  const level: ContrastLevel = aaa ? "AAA" : aa ? "AA" : aaLarge ? "AA Large" : "Fail";
  return { ratio, level, aa, aaLarge, aaa };
}

/** Returns `#000000` or `#FFFFFF` for optimal readability against the given color. */
export function getContrastColor(color: string | Pick<Rgba, "r" | "g" | "b">): "#000000" | "#FFFFFF" {
  const rgb = typeof color === "string" ? parseColor(color) : color;
  if (!rgb) return "#FFFFFF";
  // Threshold tuned so vibrant mid-tones (e.g. #3B82F6, #10B981, #8B5CF6) get crisp white icons.
  return getRelativeLuminance(rgb) > 0.36 ? "#000000" : "#FFFFFF";
}

export function toSafeCssColor(input: string | null | undefined, fallback = "transparent"): string {
  if (input == null || input.trim() === "") return fallback;
  const parsed = parseColor(input);
  if (!parsed) return fallback;
  if (parsed.a === 0) return "transparent";
  if (parsed.a < 1) return `rgb(${parsed.r} ${parsed.g} ${parsed.b} / ${parsed.a})`;
  return rgbaToHex(parsed);
}

export function isSameColor(a: string, b: string, checkAlpha = false): boolean {
  const ra = parseColor(a);
  const rb = parseColor(b);
  if (!ra || !rb) return a.trim().toUpperCase() === b.trim().toUpperCase();
  if (ra.r !== rb.r || ra.g !== rb.g || ra.b !== rb.b) return false;
  return !checkAlpha || Math.round(ra.a * 255) === Math.round(rb.a * 255);
}
