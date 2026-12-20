interface EyeDropperLike {
  open(): Promise<{ sRGBHex: string }>;
}

export function isEyeDropperSupported(): boolean {
  return typeof window !== "undefined" && "EyeDropper" in window;
}

/** Opens the native EyeDropper (Chromium only). Resolves to a hex string, or null if cancelled/unsupported. */
export async function pickWithEyeDropper(): Promise<string | null> {
  if (!isEyeDropperSupported()) return null;
  try {
    const Ctor = (window as unknown as { EyeDropper: new () => EyeDropperLike }).EyeDropper;
    const { sRGBHex } = await new Ctor().open();
    return sRGBHex;
  } catch {
    return null; // user pressed Escape
  }
}

/** Adds a color to the front of a recent list: de-duplicated (case-insensitive) and capped. */
export function pushRecentColor(list: readonly string[], color: string, max = 11): string[] {
  const key = color.toUpperCase();
  return [key, ...list.filter((c) => c.toUpperCase() !== key)].slice(0, max);
}
