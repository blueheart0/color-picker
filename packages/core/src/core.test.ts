import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CIRCLE_PALETTE,
  COMPACT_PALETTE,
  ColorController,
  clamp,
  computePopoverPosition,
  describeColor,
  formatHsl,
  formatOklch,
  formatRgb,
  formatSnapshot,
  getContrastColor,
  getContrastRatio,
  getContrastReport,
  getLabels,
  getSliderSwatches,
  hslToHsv,
  hsvToHsl,
  hsvToRgb,
  isEyeDropperSupported,
  isSameColor,
  oklchToRgb,
  parseColor,
  pickWithEyeDropper,
  pointToSV,
  pointToWheelHue,
  pushRecentColor,
  rgbaToHex,
  rgbToHsv,
  rgbToOklch,
  SWATCH_GROUPS,
  stepChannelFromKey,
  stepHueFromKey,
  stepSVFromKey,
  wheelHueThumbPosition,
} from "./index";

describe("convert", () => {
  it("parses hex variants", () => {
    expect(parseColor("#f00")).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseColor("#f008")?.a).toBeCloseTo(0.533, 2);
    expect(parseColor("00FF00")).toEqual({ r: 0, g: 255, b: 0, a: 1 });
    expect(parseColor("#0000FF80")?.a).toBeCloseTo(0.5, 1);
  });
  it("parses rgb()/rgba() including space/slash syntax", () => {
    expect(parseColor("rgb(1, 2, 3)")).toEqual({ r: 1, g: 2, b: 3, a: 1 });
    expect(parseColor("rgba(1,2,3,0.5)")?.a).toBe(0.5);
    expect(parseColor("rgb(255 0 128 / 50%)")).toEqual({ r: 255, g: 0, b: 128, a: 0.5 });
  });
  it("parses hsl()/hsla() including space/slash syntax", () => {
    expect(parseColor("hsl(0, 100%, 50%)")).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseColor("hsla(120, 100%, 50%, 0.5)")).toEqual({ r: 0, g: 255, b: 0, a: 0.5 });
    expect(parseColor("hsl(240 100% 50% / 50%)")).toEqual({ r: 0, g: 0, b: 255, a: 0.5 });
  });
  it("round-trips hsv <-> hsl and formats hsl", () => {
    const start = { h: 210, s: 0.67, v: 0.6, a: 1 };
    const hsl = hsvToHsl(start);
    const back = hslToHsv(hsl);
    expect(back.h).toBeCloseTo(start.h, 3);
    expect(back.s).toBeCloseTo(start.s, 3);
    expect(back.v).toBeCloseTo(start.v, 3);
    expect(formatHsl({ h: 210, s: 0.5, l: 0.4, a: 1 })).toBe("hsl(210, 50%, 40%)");
    expect(formatHsl({ h: 210, s: 0.5, l: 0.4, a: 0.5 })).toBe("hsla(210, 50%, 40%, 0.5)");
  });
  it("computes WCAG contrast color and color equality", () => {
    expect(getContrastColor("#FFFFFF")).toBe("#000000");
    expect(getContrastColor("#000000")).toBe("#FFFFFF");
    expect(getContrastColor("#FEF3C7")).toBe("#000000");
    expect(getContrastColor("#1E3A8A")).toBe("#FFFFFF");
    expect(isSameColor("#f00", "#FF0000")).toBe(true);
    expect(isSameColor("#ff000080", "#FF0000", true)).toBe(false);
    expect(isSameColor("#ff000080", "#FF0000", false)).toBe(true);
  });
  it("rejects invalid input", () => {
    expect(parseColor("#12")).toBeNull();
    expect(parseColor("nope")).toBeNull();
  });
  it("guards clamp against NaN and Infinity", () => {
    expect(clamp(Number.NaN, 0, 255)).toBe(0);
    expect(clamp(Number.POSITIVE_INFINITY, 0, 100)).toBe(0);
    expect(clamp(150, 0, 100)).toBe(100);
    expect(clamp(-10, 0, 100)).toBe(0);
  });
  it("round-trips rgb <-> hsv", () => {
    for (const hex of ["#7CC800", "#123456", "#FFFFFF", "#000000", "#FF00FF"]) {
      const rgba = parseColor(hex);
      expect(rgba).not.toBeNull();
      if (!rgba) continue;
      expect(rgbaToHex(hsvToRgb(rgbToHsv(rgba)))).toBe(hex);
    }
  });
  it("keeps the hue hint for grays", () => {
    expect(rgbToHsv({ r: 128, g: 128, b: 128, a: 1 }, 200).h).toBe(200);
  });
  it("emits 8-digit hex only when alpha < 1", () => {
    expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 1 }, true)).toBe("#FF0000");
    expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 0.5 }, true)).toBe("#FF000080");
  });
  it("formats rgb and rgba strings", () => {
    expect(formatRgb({ r: 10, g: 20, b: 30, a: 1 })).toBe("rgb(10, 20, 30)");
    expect(formatRgb({ r: 10, g: 20, b: 30, a: 0.5 })).toBe("rgba(10, 20, 30, 0.5)");
  });
  it("supports OKLCH conversion, formatting, parsing, and transparent keyword", () => {
    expect(parseColor("transparent")).toEqual({ r: 0, g: 0, b: 0, a: 0 });
    const blue = parseColor("#3B82F6");
    expect(blue).not.toBeNull();
    if (!blue) return;
    const oklch = rgbToOklch(blue);
    const back = oklchToRgb(oklch);
    expect(Math.abs(back.r - blue.r)).toBeLessThanOrEqual(2);
    expect(Math.abs(back.g - blue.g)).toBeLessThanOrEqual(2);
    expect(Math.abs(back.b - blue.b)).toBeLessThanOrEqual(2);
    expect(formatOklch(oklch)).toMatch(/^oklch\(/);
    expect(formatOklch({ l: 0.5, c: 0.1, h: 120, a: 0.5 })).toBe("oklch(0.5 0.1 120 / 0.5)");
    const parsedOklch = parseColor("oklch(62.3% 0.188 259.8 / 50%)");
    expect(parsedOklch?.a).toBeCloseTo(0.5, 2);
  });
  it("computes WCAG contrast ratio and report", () => {
    expect(getContrastRatio("#000000", "#FFFFFF")).toBe(21);
    expect(getContrastReport("#000000", "#FFFFFF")).toEqual({
      ratio: 21,
      level: "AAA",
      aa: true,
      aaLarge: true,
      aaa: true,
    });
    expect(getContrastReport("#767676", "#FFFFFF")?.level).toBe("AA");
    expect(getContrastReport("#CCCCCC", "#FFFFFF")?.level).toBe("Fail");
    expect(getContrastRatio("invalid", "#FFFFFF")).toBeNull();
    expect(getContrastReport("invalid", "#FFFFFF")).toBeNull();
  });
});

describe("i18n & v0.3.0 helpers", () => {
  it("returns localized labels with overrides", () => {
    expect(getLabels("en").hueSlider).toBe("Hue");
    expect(getLabels("en").formatValue("oklch")).toBe("OKLCH color value");
    expect(getLabels("en").selectColor("#FF0000")).toBe("Select #FF0000");
    expect(getLabels("ko").hueSlider).toBe("색상");
    expect(getLabels("ko").formatValue("oklch")).toBe("OKLCH 색상 값");
    expect(getLabels("ko").selectColor("#FF0000")).toBe("#FF0000 선택");
    expect(getLabels("ko", { hueSlider: "커스텀" }).hueSlider).toBe("커스텀");
  });
  it("describes colors in EN and KO including achromatic and alpha", () => {
    expect(describeColor({ h: 0, s: 0, v: 0, a: 1 }, "en")).toBe("black");
    expect(describeColor({ h: 0, s: 0, v: 0, a: 0.5 }, "ko")).toBe("검정, 투명도 50%");
    expect(describeColor({ h: 0, s: 0, v: 1, a: 1 }, "ko")).toBe("흰색");
    expect(describeColor({ h: 0, s: 0, v: 1, a: 1 }, "en")).toBe("white");
    expect(describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "en")).toBe("light gray");
    expect(describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "ko")).toBe("밝은 회색");
    expect(describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "en")).toBe("dark gray");
    expect(describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "ko")).toBe("어두운 회색");
    expect(describeColor({ h: 0, s: 0, v: 0.5, a: 0.5 }, "en")).toContain("50% opacity");
    expect(describeColor({ h: 0, s: 0, v: 0.5, a: 1 }, "ko")).toBe("회색");
    expect(describeColor({ h: 240, s: 0.9, v: 0.9, a: 1 }, "ko")).toContain("파랑");
    expect(describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "en")).toContain("light muted red");
    expect(describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "ko")).toContain("밝은 연한 빨강");
    expect(describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "en")).toContain("dark");
    expect(describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "ko")).toContain("어두운");
    expect(describeColor({ h: 120, s: 0.9, v: 0.6, a: 1 }, "en")).toContain("vibrant green");
  });
  it("supports setOklch, formatSnapshot, wheel math, and channel stepping", () => {
    const c = new ColorController("#3B82F6");
    expect(c.snapshot.oklchString).toMatch(/^oklch\(/);
    expect(formatSnapshot(c.snapshot, "oklch")).toBe(c.snapshot.oklchString);
    expect(formatSnapshot(c.snapshot, "rgb")).toBe(c.snapshot.rgbString);
    expect(formatSnapshot(c.snapshot, "hsl")).toBe(c.snapshot.hslString);
    expect(formatSnapshot(c.snapshot, "hex", false)).toBe(c.snapshot.hex);
    c.setOklch(70, 0.15, 150);
    expect(c.snapshot.oklcha.h).toBeCloseTo(150, 0);

    const rect = { left: 0, top: 0, width: 200, height: 200 };
    expect(pointToWheelHue(100, 10, rect)).toBeCloseTo(0, 1);
    expect(pointToWheelHue(190, 100, rect)).toBeCloseTo(90, 1);
    expect(pointToWheelHue(100, 100, rect)).toBe(0);
    const thumb = wheelHueThumbPosition(0);
    expect(thumb.left).toBeCloseTo(50, 1);
    expect(thumb.top).toBeLessThan(15);

    expect(stepHueFromKey("ArrowRight", 355, true)).toBe(10);
    expect(stepHueFromKey("ArrowLeft", 5, true)).toBe(350);
    expect(stepHueFromKey("PageUp", 10)).toBe(40);
    expect(stepHueFromKey("PageDown", 10)).toBe(340);
    expect(stepHueFromKey("Home", 123)).toBe(0);
    expect(stepHueFromKey("End", 123)).toBe(359);
    expect(stepHueFromKey("Enter", 10)).toBeNull();

    expect(stepChannelFromKey("ArrowUp", 10, 0, 255, false)).toBe(11);
    expect(stepChannelFromKey("ArrowUp", 10, 0, 255, true)).toBe(20);
    expect(stepChannelFromKey("ArrowDown", 5, 0, 255, true)).toBe(0);
    expect(stepChannelFromKey("Enter", 10, 0, 255)).toBeNull();
  });
});

describe("controller", () => {
  it("keeps s/v/alpha when hue changes", () => {
    const c = new ColorController("#336699");
    const before = c.snapshot.hsva;
    c.setHue(10);
    expect(c.snapshot.hsva.s).toBeCloseTo(before.s);
    expect(c.snapshot.hsva.v).toBeCloseTo(before.v);
  });
  it("keeps hue when dragged to a gray point", () => {
    const c = new ColorController("#FF0000");
    c.setHue(120);
    c.setSV(0, 0.5);
    expect(c.snapshot.hsva.h).toBe(120);
  });
  it("preserves existing RGB channels when passed NaN", () => {
    const c = new ColorController("#336699");
    c.setRgb(Number.NaN, 128, Number.POSITIVE_INFINITY);
    expect(c.snapshot.rgba).toEqual({ r: 51, g: 128, b: 153, a: 1 });
  });
  it("supports setHsl and guards NaN channels", () => {
    const c = new ColorController("#FF0000");
    c.setHsl(120, 100, 50);
    expect(c.snapshot.hex).toBe("#00FF00");
    expect(c.snapshot.hslString).toBe("hsl(120, 100%, 50%)");
    c.setHsl(Number.NaN, Number.NaN, 25);
    expect(c.snapshot.hex).toBe("#008000");
  });
  it("setColor returns false on invalid input and does not notify", () => {
    const c = new ColorController();
    let calls = 0;
    c.subscribe(() => calls++);
    calls = 0;
    expect(c.setColor("zzz")).toBe(false);
    expect(calls).toBe(0);
  });
  it("notifies subscribers", () => {
    const c = new ColorController();
    const seen: string[] = [];
    const off = c.subscribe((s) => seen.push(s.hex));
    c.setColor("#00FF00");
    off();
    c.setColor("#0000FF");
    expect(seen).toEqual(["#FF0000", "#00FF00"]);
  });
});

describe("palettes & popover positioning", () => {
  it("exports non-empty palettes and 6 slider swatches", () => {
    expect(COMPACT_PALETTE.length).toBe(24);
    expect(CIRCLE_PALETTE.length).toBe(14);
    expect(SWATCH_GROUPS.length).toBe(8);
    expect(getSliderSwatches(210).length).toBe(6);
  });
  it("positions below by default, flips to top when tight, and clamps horizontally", () => {
    const base = computePopoverPosition(
      { top: 100, left: 40, right: 160, bottom: 136, width: 120, height: 36 },
      { width: 256, height: 280 },
      { width: 1024, height: 768 },
    );
    expect(base).toEqual({ top: 142, left: 40, side: "bottom" });

    const flipped = computePopoverPosition(
      { top: 680, left: 900, right: 1000, bottom: 716, width: 100, height: 36 },
      { width: 256, height: 280 },
      { width: 1024, height: 768 },
    );
    expect(flipped.side).toBe("top");
    expect(flipped.top).toBe(394);
    expect(flipped.left).toBe(760);
  });
});

describe("helpers", () => {
  it("maps pointer to s/v with clamping and guards zero-sized rects", () => {
    const rect = { left: 0, top: 0, width: 100, height: 100 };
    expect(pointToSV(50, 25, rect)).toEqual({ s: 0.5, v: 0.75 });
    expect(pointToSV(-10, 500, rect)).toEqual({ s: 0, v: 0 });
    expect(pointToSV(10, 20, { left: 0, top: 0, width: 0, height: 0 })).toEqual({ s: 0, v: 1 });
  });
  it("computes keyboard steps for SV area", () => {
    const base = { h: 120, s: 0.5, v: 0.5, a: 1 };
    expect(stepSVFromKey("ArrowRight", base)).toEqual({ s: 0.51, v: 0.5 });
    expect(stepSVFromKey("ArrowLeft", base, true)).toEqual({ s: 0.4, v: 0.5 });
    expect(stepSVFromKey("ArrowUp", base)).toEqual({ s: 0.5, v: 0.51 });
    expect(stepSVFromKey("ArrowDown", base, true)).toEqual({ s: 0.5, v: 0.4 });
    expect(stepSVFromKey("Home", base)).toEqual({ s: 0, v: 0.5 });
    expect(stepSVFromKey("End", base)).toEqual({ s: 1, v: 0.5 });
    expect(stepSVFromKey("PageUp", base)).toEqual({ s: 0.5, v: 0.6 });
    expect(stepSVFromKey("PageDown", base)).toEqual({ s: 0.5, v: 0.4 });
    expect(stepSVFromKey("Enter", base)).toBeNull();
  });
  it("dedups and caps recent colors", () => {
    expect(pushRecentColor(["#AAA", "#BBB"], "#bbb", 2)).toEqual(["#BBB", "#AAA"]);
    expect(pushRecentColor(["#1", "#2"], "#3", 2)).toEqual(["#3", "#1"]);
  });
  describe("EyeDropper helpers", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      delete (window as unknown as Record<string, unknown>).EyeDropper;
    });
    it("returns null when unsupported", async () => {
      expect(isEyeDropperSupported()).toBe(false);
      expect(await pickWithEyeDropper()).toBeNull();
    });
    it("returns picked color when supported and null when aborted", async () => {
      const open = vi.fn().mockResolvedValueOnce({ sRGBHex: "#112233" }).mockRejectedValueOnce(new Error("Abort"));
      (window as unknown as { EyeDropper: unknown }).EyeDropper = class {
        open = open;
      };
      expect(isEyeDropperSupported()).toBe(true);
      expect(await pickWithEyeDropper()).toBe("#112233");
      expect(await pickWithEyeDropper()).toBeNull();
    });
  });
});
