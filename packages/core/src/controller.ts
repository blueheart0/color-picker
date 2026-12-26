import {
  type ColorFormat,
  clamp,
  formatHsl,
  formatOklch,
  formatRgb,
  type Hsla,
  type Hsva,
  hslToHsv,
  hsvToHsl,
  hsvToRgb,
  type Oklcha,
  oklchToRgb,
  parseColor,
  type Rgba,
  rgbaToHex,
  rgbToHsv,
  rgbToOklch,
} from "./convert";

export interface ColorSnapshot {
  hsva: Hsva;
  rgba: Rgba;
  hsla: Hsla;
  oklcha: Oklcha;
  hex: string;
  hexa: string;
  rgbString: string;
  hslString: string;
  oklchString: string;
}

export type ColorListener = (snapshot: ColorSnapshot) => void;

export function snapshotFrom(hsva: Hsva): ColorSnapshot {
  const rgba = hsvToRgb(hsva);
  const hsla = hsvToHsl(hsva);
  const oklcha = rgbToOklch(rgba, hsva.h);
  return {
    hsva,
    rgba,
    hsla,
    oklcha,
    hex: rgbaToHex(rgba),
    hexa: rgbaToHex(rgba, true),
    rgbString: formatRgb(rgba),
    hslString: formatHsl(hsla),
    oklchString: formatOklch(oklcha),
  };
}

/** Formats a snapshot according to `outputFormat` and `enableAlpha`. */
export function formatSnapshot(snapshot: ColorSnapshot, format: ColorFormat = "hex", enableAlpha = false): string {
  switch (format) {
    case "rgb":
      return snapshot.rgbString;
    case "hsl":
      return snapshot.hslString;
    case "oklch":
      return snapshot.oklchString;
    default:
      return enableAlpha ? snapshot.hexa : snapshot.hex;
  }
}

/** Maps a pointer position relative to a circular wheel to hue in degrees (0..360, 0° at top/12 o'clock). */
export function pointToWheelHue(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): number {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  if (dx === 0 && dy === 0) return 0;
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  return ((deg % 360) + 360) % 360;
}

/** Returns percentage coordinates for the hue thumb on a wheel ring (`ringRatio` is 0..1 of radius). */
export function wheelHueThumbPosition(hue: number, ringRatio = 0.89): { left: number; top: number } {
  const rad = ((((hue % 360) + 360) % 360) - 90) * (Math.PI / 180);
  const r = clamp(ringRatio, 0, 1) * 50;
  return {
    left: 50 + Math.cos(rad) * r,
    top: 50 + Math.sin(rad) * r,
  };
}

/** Computes the next hue angle for keyboard navigation on the wheel ring. */
export function stepHueFromKey(key: string, hue: number, shiftKey = false): number | null {
  const step = shiftKey ? 15 : 1;
  const wrap = (h: number) => ((h % 360) + 360) % 360;
  switch (key) {
    case "ArrowRight":
    case "ArrowUp":
      return wrap(hue + step);
    case "ArrowLeft":
    case "ArrowDown":
      return wrap(hue - step);
    case "PageUp":
      return wrap(hue + 30);
    case "PageDown":
      return wrap(hue - 30);
    case "Home":
      return 0;
    case "End":
      return 359;
    default:
      return null;
  }
}

/** Steps a numeric color channel with ArrowUp / ArrowDown (10x when Shift is held). */
export function stepChannelFromKey(
  key: string,
  current: number,
  min: number,
  max: number,
  shiftKey = false,
  baseStep = 1,
): number | null {
  const step = shiftKey ? baseStep * 10 : baseStep;
  if (key === "ArrowUp") return clamp(current + step, min, max);
  if (key === "ArrowDown") return clamp(current - step, min, max);
  return null;
}

/** Maps a pointer position inside a rectangle to saturation/value (x → s, y → 1 - v). */
export function pointToSV(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): { s: number; v: number } {
  const s = rect.width <= 0 ? 0 : clamp((clientX - rect.left) / rect.width, 0, 1);
  const v = rect.height <= 0 ? 1 : 1 - clamp((clientY - rect.top) / rect.height, 0, 1);
  return { s, v };
}

/** Computes the next saturation/value for keyboard navigation on the SV area. */
export function stepSVFromKey(key: string, hsva: Hsva, shiftKey = false): { s: number; v: number } | null {
  const step = shiftKey ? 0.1 : 0.01;
  switch (key) {
    case "ArrowLeft":
      return { s: clamp(hsva.s - step, 0, 1), v: hsva.v };
    case "ArrowRight":
      return { s: clamp(hsva.s + step, 0, 1), v: hsva.v };
    case "ArrowUp":
      return { s: hsva.s, v: clamp(hsva.v + step, 0, 1) };
    case "ArrowDown":
      return { s: hsva.s, v: clamp(hsva.v - step, 0, 1) };
    case "Home":
      return { s: 0, v: hsva.v };
    case "End":
      return { s: 1, v: hsva.v };
    case "PageUp":
      return { s: hsva.s, v: clamp(hsva.v + 0.1, 0, 1) };
    case "PageDown":
      return { s: hsva.s, v: clamp(hsva.v - 0.1, 0, 1) };
    default:
      return null;
  }
}

/** Framework-agnostic color state. Each framework wrapper just subscribes to it. */
export class ColorController {
  private hsva: Hsva;
  private listeners = new Set<ColorListener>();
  private notifying = false;
  private pendingNotify = false;
  private static MAX_REENTRANT_FLUSHES = 8;

  constructor(initial: string = "#FF0000") {
    const rgba = parseColor(initial) ?? { r: 255, g: 0, b: 0, a: 1 };
    this.hsva = rgbToHsv(rgba);
  }

  get snapshot(): ColorSnapshot {
    return snapshotFrom(this.hsva);
  }

  subscribe(listener: ColorListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => this.listeners.delete(listener);
  }

  private commit(next: Hsva) {
    this.hsva = next;
    if (this.notifying) {
      this.pendingNotify = true;
      return;
    }
    this.notifying = true;
    this.pendingNotify = false;
    try {
      for (let i = 0; i < ColorController.MAX_REENTRANT_FLUSHES; i++) {
        const snapshot = this.snapshot;
        for (const listener of Array.from(this.listeners)) {
          listener(snapshot);
          if (this.pendingNotify) break;
        }
        if (!this.pendingNotify) break;
        this.pendingNotify = false;
      }
    } finally {
      this.notifying = false;
      this.pendingNotify = false;
    }
  }

  setSV(s: number, v: number) {
    this.commit({ ...this.hsva, s: clamp(s, 0, 1), v: clamp(v, 0, 1) });
  }

  /** Changing hue keeps saturation, value and alpha. */
  setHue(h: number) {
    this.commit({ ...this.hsva, h: clamp(h, 0, 360) });
  }

  setAlpha(a: number) {
    this.commit({ ...this.hsva, a: clamp(a, 0, 1) });
  }

  setRgb(r: number, g: number, b: number) {
    const current = this.snapshot.rgba;
    const nextR = Number.isFinite(r) ? clamp(r, 0, 255) : current.r;
    const nextG = Number.isFinite(g) ? clamp(g, 0, 255) : current.g;
    const nextB = Number.isFinite(b) ? clamp(b, 0, 255) : current.b;
    this.commit(rgbToHsv({ r: nextR, g: nextG, b: nextB, a: this.hsva.a }, this.hsva.h));
  }

  setHsl(h: number, sPercent: number, lPercent: number) {
    const current = hsvToHsl(this.hsva);
    const nextH = Number.isFinite(h) ? clamp(h, 0, 360) : current.h;
    const nextS = Number.isFinite(sPercent) ? clamp(sPercent, 0, 100) / 100 : current.s;
    const nextL = Number.isFinite(lPercent) ? clamp(lPercent, 0, 100) / 100 : current.l;
    this.commit(hslToHsv({ h: nextH, s: nextS, l: nextL, a: this.hsva.a }));
  }

  setOklch(lPercent: number, c: number, h: number) {
    const current = rgbToOklch(this.snapshot.rgba, this.hsva.h);
    const nextL = Number.isFinite(lPercent) ? clamp(lPercent, 0, 100) / 100 : current.l;
    const nextC = Number.isFinite(c) ? clamp(c, 0, 0.4) : current.c;
    const nextH = Number.isFinite(h) ? ((h % 360) + 360) % 360 : current.h;
    const rgba = oklchToRgb({ l: nextL, c: nextC, h: nextH, a: this.hsva.a });
    this.commit(rgbToHsv(rgba, nextH));
  }

  /** Returns false (and leaves the state untouched) when the string cannot be parsed. */
  setColor(input: string): boolean {
    const rgba = parseColor(input);
    if (!rgba) return false;
    this.commit(rgbToHsv(rgba, this.hsva.h));
    return true;
  }
}
