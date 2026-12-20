import {
  clamp,
  formatHsl,
  formatRgb,
  type Hsla,
  type Hsva,
  hslToHsv,
  hsvToHsl,
  hsvToRgb,
  parseColor,
  type Rgba,
  rgbaToHex,
  rgbToHsv,
} from "./convert";

export interface ColorSnapshot {
  hsva: Hsva;
  rgba: Rgba;
  hsla: Hsla;
  hex: string;
  hexa: string;
  rgbString: string;
  hslString: string;
}

export type ColorListener = (snapshot: ColorSnapshot) => void;

export function snapshotFrom(hsva: Hsva): ColorSnapshot {
  const rgba = hsvToRgb(hsva);
  const hsla = hsvToHsl(hsva);
  return {
    hsva,
    rgba,
    hsla,
    hex: rgbaToHex(rgba),
    hexa: rgbaToHex(rgba, true),
    rgbString: formatRgb(rgba),
    hslString: formatHsl(hsla),
  };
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
    const snap = this.snapshot;
    for (const listener of this.listeners) listener(snap);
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

  /** Returns false (and leaves the state untouched) when the string cannot be parsed. */
  setColor(input: string): boolean {
    const rgba = parseColor(input);
    if (!rgba) return false;
    this.commit(rgbToHsv(rgba, this.hsva.h));
    return true;
  }
}
