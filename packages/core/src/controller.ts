import { clamp, formatRgb, type Hsva, hsvToRgb, parseColor, type Rgba, rgbaToHex, rgbToHsv } from "./convert";

export interface ColorSnapshot {
  hsva: Hsva;
  rgba: Rgba;
  hex: string;
  hexa: string;
  rgbString: string;
}

export type ColorListener = (snapshot: ColorSnapshot) => void;

export function snapshotFrom(hsva: Hsva): ColorSnapshot {
  const rgba = hsvToRgb(hsva);
  return { hsva, rgba, hex: rgbaToHex(rgba), hexa: rgbaToHex(rgba, true), rgbString: formatRgb(rgba) };
}

/** Maps a pointer position inside a rectangle to saturation/value (x → s, y → 1 - v). */
export function pointToSV(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): { s: number; v: number } {
  const s = clamp((clientX - rect.left) / rect.width, 0, 1);
  const v = 1 - clamp((clientY - rect.top) / rect.height, 0, 1);
  return { s, v };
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
    this.commit(
      rgbToHsv({ r: clamp(r, 0, 255), g: clamp(g, 0, 255), b: clamp(b, 0, 255), a: this.hsva.a }, this.hsva.h),
    );
  }

  /** Returns false (and leaves the state untouched) when the string cannot be parsed. */
  setColor(input: string): boolean {
    const rgba = parseColor(input);
    if (!rgba) return false;
    this.commit(rgbToHsv(rgba, this.hsva.h));
    return true;
  }
}
