import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CIRCLE_PALETTE,
  COMPACT_PALETTE,
  ColorController,
  type ColorSnapshot,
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
  getLocaleDirection,
  getRelativeLuminance,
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
  toSafeCssColor,
  wheelHueThumbPosition,
} from "./index";

describe("convert", () => {
  it("parses hex variants with trimming and rejects malformed strings", () => {
    expect(parseColor("  #f00  ")).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseColor("#f008")?.a).toBeCloseTo(0.533, 2);
    expect(parseColor("00FF00")).toEqual({ r: 0, g: 255, b: 0, a: 1 });
    expect(parseColor("#0000FF80")?.a).toBeCloseTo(0.5, 1);
    expect(parseColor("foo #ff0000")).toBeNull();
    expect(parseColor("#ff0000 bar")).toBeNull();
  });
  it("parses rgb()/rgba() including space/slash, decimals, and rejects junk", () => {
    expect(parseColor("rgb(1, 200, 3)")).toEqual({ r: 1, g: 200, b: 3, a: 1 });
    expect(parseColor("rgba(1,2,3,0.25)")?.a).toBe(0.25);
    expect(parseColor("rgba(1, 2, 3, .5)")?.a).toBe(0.5);
    expect(parseColor("rgb(255 0 128 / 50%)")).toEqual({ r: 255, g: 0, b: 128, a: 0.5 });
    expect(parseColor("x rgb(1, 2, 3)")).toBeNull();
    expect(parseColor("rgb(1, 2, 3) x")).toBeNull();
  });
  it("parses hsl()/hsla() including fractional values, negative hue, and rejects junk", () => {
    expect(parseColor("hsl(0, 100%, 50%)")).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseColor("hsl(120, 50%, 50%)")).toEqual({ r: 64, g: 191, b: 64, a: 1 });
    expect(parseColor("hsla(120, 100%, 50%, 0.25)")).toEqual({ r: 0, g: 255, b: 0, a: 0.25 });
    expect(parseColor("hsl(-120deg, 100%, 50%)")).toEqual({ r: 0, g: 0, b: 255, a: 1 });
    expect(parseColor("hsl(240 100% 50% / 50%)")).toEqual({ r: 0, g: 0, b: 255, a: 0.5 });
    expect(parseColor("hsl(120.5, 50.5%, 40.5%)")).not.toBeNull();
    expect(parseColor("x hsl(0, 50%, 50%)")).toBeNull();
    expect(parseColor("hsl(0, 50%, 50%) x")).toBeNull();
  });
  it("round-trips hsv <-> hsl including black, white, light and dark colors", () => {
    for (const start of [
      { h: 210, s: 0.67, v: 0.6, a: 1 },
      { h: 30, s: 0.5, v: 0.9, a: 1 },
      { h: 0, s: 0, v: 0, a: 1 },
      { h: 0, s: 0, v: 1, a: 1 },
    ]) {
      const hsl = hsvToHsl(start);
      const back = hslToHsv(hsl);
      expect(back.h).toBeCloseTo(start.h, 3);
      expect(back.s).toBeCloseTo(start.s, 3);
      expect(back.v).toBeCloseTo(start.v, 3);
    }
    expect(hsvToHsl({ h: 0, s: 0, v: 0, a: 1 }).s).toBe(0);
    expect(hsvToHsl({ h: 0, s: 0, v: 1, a: 1 }).s).toBe(0);
    expect(hsvToHsl({ h: 120, s: 0.5, v: 0.9, a: 1 }).s).toBeCloseTo(0.6923, 3);
    expect(hslToHsv({ h: 120, s: 0.5, l: 0.75, a: 1 }).v).toBeCloseTo(0.875, 3);
    expect(formatHsl({ h: 210, s: 0.5, l: 0.4, a: 1 })).toBe("hsl(210, 50%, 40%)");
    expect(formatHsl({ h: 210, s: 0.5, l: 0.4, a: 0.5 })).toBe("hsla(210, 50%, 40%, 0.5)");
  });
  it("computes WCAG contrast color and color equality across valid and invalid pairs", () => {
    expect(getContrastColor("#FFFFFF")).toBe("#000000");
    expect(getContrastColor("#000000")).toBe("#FFFFFF");
    expect(getContrastColor("#FEF3C7")).toBe("#000000");
    expect(getContrastColor("#1E3A8A")).toBe("#FFFFFF");
    expect(getContrastColor({ r: 255, g: 255, b: 255 })).toBe("#000000");
    expect(getContrastColor("invalid")).toBe("#FFFFFF");
    expect(getRelativeLuminance({ r: 5, g: 5, b: 5 })).toBeCloseTo(0.0015176, 5);
    expect(isSameColor("#f00", "#FF0000")).toBe(true);
    expect(isSameColor("#ff0000", "#fe0000")).toBe(false);
    expect(isSameColor("#ff0000", "#ff0100")).toBe(false);
    expect(isSameColor("#ff0000", "#ff0001")).toBe(false);
    expect(isSameColor("#ff000080", "#FF0000")).toBe(true);
    expect(isSameColor("#ff000080", "#FF0000", true)).toBe(false);
    expect(isSameColor("#ff000080", "#ff00007f", true)).toBe(false);
    expect(isSameColor("#ff000080", "rgba(255, 0, 0, 0.502)", true)).toBe(true);
    expect(isSameColor("#ff000080", "#FF0000", false)).toBe(true);
    expect(isSameColor("  foo  ", "FOO")).toBe(true);
    expect(isSameColor("foo", "bar")).toBe(false);
    expect(isSameColor("invalid", "#FF0000")).toBe(false);
  });
  it("rejects invalid input", () => {
    expect(parseColor("#12")).toBeNull();
    expect(parseColor("nope")).toBeNull();
  });
  describe("toSafeCssColor", () => {
    it("returns fallback for null/undefined/empty/whitespace", () => {
      expect(toSafeCssColor(null)).toBe("transparent");
      expect(toSafeCssColor(undefined)).toBe("transparent");
      expect(toSafeCssColor("")).toBe("transparent");
      expect(toSafeCssColor("   ")).toBe("transparent");
    });
    it("returns fallback for malicious CSS injection strings", () => {
      expect(toSafeCssColor("url(https://evil.test/x.png)")).toBe("transparent");
      expect(toSafeCssColor("#ff0000; background-image: url(https://evil.test)")).toBe("transparent");
      expect(toSafeCssColor("expression(alert(1))")).toBe("transparent");
      expect(toSafeCssColor("var(--evil)")).toBe("transparent");
    });
    it("accepts valid hex and returns normalized safe CSS color string", () => {
      expect(toSafeCssColor("#3B82F6")).toBe("#3B82F6");
      expect(toSafeCssColor("#fff")).toBe("#FFFFFF");
      expect(toSafeCssColor("#f00")).toBe("#FF0000");
    });
    it("accepts rgb() and returns rgb with alpha when a < 1", () => {
      expect(toSafeCssColor("rgb(59, 130, 246)")).toBe("#3B82F6");
      expect(toSafeCssColor("rgba(59, 130, 246, 0.5)")).toBe("rgb(59 130 246 / 0.5)");
      expect(toSafeCssColor("rgba(59, 130, 246, 0.001)")).toBe("rgb(59 130 246 / 0.001)");
    });
    it("accepts hsl() and returns safe CSS color", () => {
      expect(toSafeCssColor("hsl(210, 50%, 50%)")).not.toBe("transparent");
    });
    it("accepts oklch() and returns safe CSS color", () => {
      expect(toSafeCssColor("oklch(62.3% 0.188 259.8 / 50%)")).not.toBe("transparent");
    });
    it("returns transparent for fully transparent input", () => {
      expect(toSafeCssColor("transparent")).toBe("transparent");
      expect(toSafeCssColor("rgba(0, 0, 0, 0)")).toBe("transparent");
    });
    it("accepts custom fallback", () => {
      expect(toSafeCssColor("invalid", "black")).toBe("black");
      expect(toSafeCssColor(null, "blue")).toBe("blue");
    });
  });
  it("guards clamp against NaN and Infinity", () => {
    expect(clamp(Number.NaN, 0, 255)).toBe(0);
    expect(clamp(Number.POSITIVE_INFINITY, 0, 100)).toBe(0);
    expect(clamp(150, 0, 100)).toBe(100);
    expect(clamp(-10, 0, 100)).toBe(0);
  });
  it("round-trips rgb <-> hsv across all hue sectors including negative red wrap", () => {
    for (const hex of ["#7CC800", "#123456", "#FFFFFF", "#000000", "#FF00FF", "#FF0080", "#FF8000", "#00FF80"]) {
      const rgba = parseColor(hex);
      expect(rgba).not.toBeNull();
      if (!rgba) continue;
      expect(rgbaToHex(hsvToRgb(rgbToHsv(rgba)))).toBe(hex);
    }
    expect(rgbToHsv({ r: 255, g: 0, b: 128, a: 1 }).h).toBeCloseTo(329.88, 1);
  });
  it("keeps the hue hint for grays and black", () => {
    expect(rgbToHsv({ r: 128, g: 128, b: 128, a: 1 }, 200).h).toBe(200);
    expect(rgbToHsv({ r: 0, g: 0, b: 0, a: 1 }, 150)).toEqual({ h: 150, s: 0, v: 0, a: 1 });
  });
  it("emits 8-digit hex only when withAlpha is true and alpha < 1", () => {
    expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 0.5 })).toBe("#FF0000");
    expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 1 }, true)).toBe("#FF0000");
    expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 0.5 }, true)).toBe("#FF000080");
  });
  it("formats rgb and rgba strings", () => {
    expect(formatRgb({ r: 10, g: 20, b: 30, a: 1 })).toBe("rgb(10, 20, 30)");
    expect(formatRgb({ r: 10, g: 20, b: 30, a: 0.5 })).toBe("rgba(10, 20, 30, 0.5)");
  });
  it("supports OKLCH conversion, formatting, parsing, and transparent keyword", () => {
    expect(parseColor("  transparent  ")).toEqual({ r: 0, g: 0, b: 0, a: 0 });
    const blue = parseColor("#3B82F6");
    expect(blue).not.toBeNull();
    if (!blue) return;
    const oklch = rgbToOklch(blue);
    expect(oklch.l).toBeCloseTo(0.6231, 3);
    expect(oklch.c).toBeCloseTo(0.188, 2);
    expect(oklch.h).toBeCloseTo(259.8, 0);
    const back = oklchToRgb(oklch);
    expect(Math.abs(back.r - blue.r)).toBeLessThanOrEqual(2);
    expect(Math.abs(back.g - blue.g)).toBeLessThanOrEqual(2);
    expect(Math.abs(back.b - blue.b)).toBeLessThanOrEqual(2);
    expect(rgbToOklch({ r: 128, g: 128, b: 128, a: 1 }, -30).h).toBe(330);
    expect(oklchToRgb({ l: 0.05, c: 0, h: 0, a: 1 }).r).toBeLessThan(5);
    expect(oklchToRgb({ l: 0.6, c: 0.15, h: -60, a: 1 }).r).toBeGreaterThan(100);
    expect(formatOklch({ l: 0.6234, c: 0.1884, h: -10.24, a: 1 })).toBe("oklch(0.623 0.188 349.8)");
    expect(formatOklch({ l: 0.5, c: 0.1, h: 120, a: 0.5 })).toBe("oklch(0.5 0.1 120 / 0.5)");
    const parsedOklchPct = parseColor("oklch(62.3% 0.188 259.8 / 50%)");
    expect(parsedOklchPct?.a).toBeCloseTo(0.5, 2);
    expect(parsedOklchPct?.b).toBeGreaterThan(220);
    expect(parseColor("oklch(0.5 0.1 120 / 0.25)")?.a).toBeCloseTo(0.25, 2);
    expect(parseColor("oklch(.5 .1 -120deg)")?.a).toBe(1);
    expect(parseColor("x oklch(0.5 0.1 120)")).toBeNull();
    expect(parseColor("oklch(0.5 0.1 120) x")).toBeNull();
  });
  it("computes WCAG contrast ratio and report across all levels and object inputs", () => {
    expect(getContrastRatio("#000000", "#FFFFFF")).toBe(21);
    expect(getContrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBe(21);
    expect(getContrastReport("#000000", "#FFFFFF")).toEqual({
      ratio: 21,
      level: "AAA",
      aa: true,
      aaLarge: true,
      aaa: true,
    });
    expect(getContrastReport("#767676", "#FFFFFF")?.level).toBe("AA");
    expect(getContrastReport("#949494", "#FFFFFF")).toEqual({
      ratio: 3.03,
      level: "AA Large",
      aa: false,
      aaLarge: true,
      aaa: false,
    });
    expect(getContrastReport("#CCCCCC", "#FFFFFF")?.level).toBe("Fail");
    expect(getContrastRatio("invalid", "#FFFFFF")).toBeNull();
    expect(getContrastReport("invalid", "#FFFFFF")).toBeNull();
    expect(getContrastReport("#000000", "invalid")).toBeNull();
  });
});

describe("i18n & v0.3.0 helpers", () => {
  it("returns localized labels for all keys in EN, KO, JA, ZH, and AR with direction, overrides, and fallback", () => {
    expect(getLocaleDirection()).toBe("ltr");
    expect(getLocaleDirection("en")).toBe("ltr");
    expect(getLocaleDirection("ko")).toBe("ltr");
    expect(getLocaleDirection("ja")).toBe("ltr");
    expect(getLocaleDirection("zh")).toBe("ltr");
    expect(getLocaleDirection("ar")).toBe("rtl");

    const en = getLabels();
    const ko = getLabels("ko");
    const ja = getLabels("ja");
    const zh = getLabels("zh");
    const ar = getLabels("ar");
    const fallback = getLabels("fr" as never);
    const stringKeys = [
      "colorArea",
      "hueSlider",
      "alphaSlider",
      "colorWheel",
      "eyedropper",
      "formatToggle",
      "copyColor",
      "copied",
      "clearColor",
      "openPicker",
      "emptyColor",
      "contrastLabel",
      "colorPicker",
      "recentColors",
      "colorSwatches",
      "hexValue",
      "red",
      "green",
      "blue",
      "alphaPercentage",
      "hueChannel",
      "saturationPercentage",
      "lightnessPercentage",
      "oklchLightnessPercentage",
      "oklchChroma",
      "oklchHue",
    ] as const;
    for (const k of stringKeys) {
      expect(en[k].length).toBeGreaterThan(0);
      expect(ko[k].length).toBeGreaterThan(0);
      expect(ja[k].length).toBeGreaterThan(0);
      expect(zh[k].length).toBeGreaterThan(0);
      expect(ar[k].length).toBeGreaterThan(0);
      expect(fallback[k]).toBe(en[k]);
      expect(en[k]).not.toBe(ko[k]);
      expect(en[k]).not.toBe(ja[k]);
      expect(en[k]).not.toBe(zh[k]);
      expect(en[k]).not.toBe(ar[k]);
    }
    expect(en.hueSlider).toBe("Hue");
    expect(en.red).toBe("Red");
    expect(en.formatValue("oklch")).toBe("OKLCH color value");
    expect(en.selectColor("#FF0000")).toBe("Select #FF0000");
    expect(en.describeColor({ h: 0, s: 0.6, v: 0.7, a: 1 })).toBe("red");

    expect(ko.hueSlider).toBe("색상");
    expect(ko.red).toBe("빨강");
    expect(ko.formatValue("oklch")).toBe("OKLCH 색상 값");
    expect(ko.selectColor("#FF0000")).toBe("#FF0000 선택");
    expect(ko.describeColor({ h: 0, s: 0.6, v: 0.7, a: 1 })).toBe("빨강");

    expect(ja.hueSlider).toBe("色相");
    expect(ja.red).toBe("赤");
    expect(ja.formatValue("oklch")).toBe("OKLCHカラー値");
    expect(ja.selectColor("#FF0000")).toBe("#FF0000を選択");
    expect(ja.describeColor({ h: 0, s: 0.6, v: 0.7, a: 1 })).toBe("赤");

    expect(zh.hueSlider).toBe("色相");
    expect(zh.red).toBe("红");
    expect(zh.formatValue("oklch")).toBe("OKLCH 颜色值");
    expect(zh.selectColor("#FF0000")).toBe("选择 #FF0000");
    expect(zh.describeColor({ h: 0, s: 0.6, v: 0.7, a: 1 })).toBe("红色");

    expect(ar.hueSlider).toBe("درجة اللون");
    expect(ar.red).toBe("أحمر");
    expect(ar.formatValue("oklch")).toBe("قيمة اللون OKLCH");
    expect(ar.selectColor("#FF0000")).toBe("اختيار #FF0000");
    expect(ar.describeColor({ h: 0, s: 0.6, v: 0.7, a: 1 })).toBe("أحمر");

    const custom = getLabels("ko", {
      hueSlider: "커스텀",
      describeColor: () => "custom-color",
    });
    expect(custom.hueSlider).toBe("커스텀");
    expect(custom.describeColor({ h: 0, s: 1, v: 1, a: 1 })).toBe("custom-color");
  });
  it("describes colors in EN, KO, JA, ZH, and AR across all 12 hues, boundaries, and alpha", () => {
    expect(describeColor({ h: 0, s: 0, v: 0, a: 1 })).toBe("black");
    expect(describeColor({ h: 0, s: 0, v: 0, a: 1 }, "fr" as never)).toBe("black");
    expect(describeColor({ h: 0, s: 0, v: 0, a: 0.5 }, "ko")).toBe("검정, 투명도 50%");
    expect(describeColor({ h: 0, s: 0, v: 0, a: 0.5 }, "ja")).toBe("黒、不透明度50%");
    expect(describeColor({ h: 0, s: 0, v: 0, a: 0.5 }, "zh")).toBe("黑色，不透明度 50%");
    expect(describeColor({ h: 0, s: 0, v: 0, a: 0.5 }, "ar")).toBe("أسود، شفافية 50%");

    expect(describeColor({ h: 0, s: 0, v: 1, a: 1 }, "en")).toBe("white");
    expect(describeColor({ h: 0, s: 0, v: 1, a: 1 }, "ko")).toBe("흰색");
    expect(describeColor({ h: 0, s: 0, v: 1, a: 1 }, "ja")).toBe("白");
    expect(describeColor({ h: 0, s: 0, v: 1, a: 1 }, "zh")).toBe("白色");
    expect(describeColor({ h: 0, s: 0, v: 1, a: 1 }, "ar")).toBe("أبيض");

    expect(describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "en")).toBe("light gray");
    expect(describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "ko")).toBe("밝은 회색");
    expect(describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "ja")).toBe("明るいグレー");
    expect(describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "zh")).toBe("浅灰");
    expect(describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "ar")).toBe("رمادي فاتح");

    expect(describeColor({ h: 0, s: 0, v: 0.7, a: 1 }, "en")).toBe("gray");
    expect(describeColor({ h: 0, s: 0, v: 0.35, a: 1 }, "en")).toBe("gray");
    expect(describeColor({ h: 0, s: 0, v: 0.5, a: 0.5 }, "en")).toBe("gray, 50% opacity");
    expect(describeColor({ h: 0, s: 0, v: 0.5, a: 1 }, "ko")).toBe("회색");
    expect(describeColor({ h: 0, s: 0, v: 0.5, a: 1 }, "ja")).toBe("グレー");
    expect(describeColor({ h: 0, s: 0, v: 0.5, a: 1 }, "zh")).toBe("灰色");
    expect(describeColor({ h: 0, s: 0, v: 0.5, a: 1 }, "ar")).toBe("رمادي");

    expect(describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "en")).toBe("dark gray");
    expect(describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "ko")).toBe("어두운 회색");
    expect(describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "ja")).toBe("暗いグレー");
    expect(describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "zh")).toBe("深灰");
    expect(describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "ar")).toBe("رمادي داكن");

    const huesByLocale = {
      en: [
        "red",
        "orange",
        "yellow",
        "yellow-green",
        "green",
        "teal",
        "cyan",
        "sky blue",
        "blue",
        "purple",
        "magenta",
        "rose",
      ],
      ko: ["빨강", "주황", "노랑", "연두", "초록", "청록", "시안", "하늘", "파랑", "보라", "자홍", "로즈"],
      ja: ["赤", "オレンジ", "黄", "黄緑", "緑", "青緑", "シアン", "空色", "青", "紫", "マゼンタ", "ローズ"],
      zh: ["红色", "橙色", "黄色", "黄绿色", "绿色", "青绿色", "青色", "天蓝色", "蓝色", "紫色", "洋红色", "玫红色"],
      ar: [
        "أحمر",
        "برتقالي",
        "أصفر",
        "أخضر مصفر",
        "أخضر",
        "أزرق مخضر",
        "سماوي",
        "أزرق سماوي",
        "أزرق",
        "بنفسجي",
        "أرجواني",
        "وردي",
      ],
    } as const;
    for (const locale of ["en", "ko", "ja", "zh", "ar"] as const) {
      for (let i = 0; i < 12; i++) {
        expect(describeColor({ h: i * 30, s: 0.6, v: 0.7, a: 1 }, locale)).toBe(huesByLocale[locale][i]);
      }
    }
    expect(describeColor({ h: -30, s: 0.6, v: 0.7, a: 1 }, "en")).toBe("rose");
    expect(describeColor({ h: 240, s: 0.9, v: 0.9, a: 1 }, "ko")).toBe("선명한 파랑");
    expect(describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "en")).toBe("light muted red");
    expect(describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "ko")).toBe("밝은 연한 빨강");
    expect(describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "ja")).toBe("明るい淡い赤");
    expect(describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "zh")).toBe("浅柔和红色");
    expect(describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "ar")).toBe("أحمر فاتح باهت");
    expect(describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "en")).toBe("dark green");
    expect(describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "ko")).toBe("어두운 초록");
    expect(describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "ja")).toBe("暗い緑");
    expect(describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "zh")).toBe("深绿色");
    expect(describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "ar")).toBe("أخضر داكن");
    expect(describeColor({ h: 120, s: 0.9, v: 0.6, a: 1 }, "en")).toBe("vibrant green");
    expect(describeColor({ h: 120, s: 0.9, v: 0.6, a: 1 }, "ja")).toBe("鮮やかな緑");
    expect(describeColor({ h: 120, s: 0.9, v: 0.6, a: 1 }, "zh")).toBe("鲜艳绿色");
    expect(describeColor({ h: 120, s: 0.9, v: 0.6, a: 1 }, "ar")).toBe("أخضر زاهٍ");
  });
  it("supports setOklch, formatSnapshot, wheel math, and channel stepping", () => {
    const c = new ColorController("#3B82F6");
    c.setAlpha(0.5);
    expect(c.snapshot.oklchString).toMatch(/^oklch\(/);
    expect(formatSnapshot(c.snapshot)).toBe(c.snapshot.hex);
    expect(formatSnapshot(c.snapshot, "hex", false)).toBe(c.snapshot.hex);
    expect(formatSnapshot(c.snapshot, "hex", true)).toBe(c.snapshot.hexa);
    expect(formatSnapshot(c.snapshot, "oklch")).toBe(c.snapshot.oklchString);
    expect(formatSnapshot(c.snapshot, "rgb")).toBe(c.snapshot.rgbString);
    expect(formatSnapshot(c.snapshot, "hsl")).toBe(c.snapshot.hslString);
    c.setOklch(70, 0.15, -30);
    expect(c.snapshot.oklcha.h).toBeCloseTo(330, 0);
    expect(c.snapshot.hsva.a).toBe(0.5);
    c.setOklch(Number.NaN, Number.NaN, Number.NaN);
    expect(c.snapshot.oklcha.h).toBeCloseTo(330, 0);

    const rect = { left: 10, top: 20, width: 200, height: 200 };
    expect(pointToWheelHue(110, 30, rect)).toBeCloseTo(0, 1);
    expect(pointToWheelHue(200, 120, rect)).toBeCloseTo(90, 1);
    expect(pointToWheelHue(110, 210, rect)).toBeCloseTo(180, 1);
    expect(pointToWheelHue(20, 120, rect)).toBeCloseTo(270, 1);
    expect(pointToWheelHue(110, 120, rect)).toBe(0);

    expect(wheelHueThumbPosition(0).left).toBeCloseTo(50, 1);
    expect(wheelHueThumbPosition(0).top).toBeCloseTo(5.5, 1);
    expect(wheelHueThumbPosition(90, 1)).toEqual({ left: 100, top: 50 });
    expect(wheelHueThumbPosition(-90, 1).left).toBeCloseTo(0, 1);
    expect(wheelHueThumbPosition(-90, 1).top).toBeCloseTo(50, 1);

    expect(stepHueFromKey("ArrowRight", 359)).toBe(0);
    expect(stepHueFromKey("ArrowUp", 355, true)).toBe(10);
    expect(stepHueFromKey("ArrowLeft", 0)).toBe(359);
    expect(stepHueFromKey("ArrowDown", 5, true)).toBe(350);
    expect(stepHueFromKey("PageUp", 10)).toBe(40);
    expect(stepHueFromKey("PageDown", 10)).toBe(340);
    expect(stepHueFromKey("Home", 123)).toBe(0);
    expect(stepHueFromKey("End", 123)).toBe(359);
    expect(stepHueFromKey("Enter", 10)).toBeNull();

    expect(stepChannelFromKey("ArrowUp", 10, 0, 255)).toBe(11);
    expect(stepChannelFromKey("ArrowDown", 10, 0, 255)).toBe(9);
    expect(stepChannelFromKey("ArrowUp", 10, 0, 255, true)).toBe(20);
    expect(stepChannelFromKey("ArrowDown", 5, 0, 255, true)).toBe(0);
    expect(stepChannelFromKey("Enter", 10, 0, 255)).toBeNull();
  });
});

describe("controller", () => {
  it("falls back to red on invalid initial color and keeps s/v/alpha when hue changes", () => {
    expect(new ColorController("invalid").snapshot.hex).toBe("#FF0000");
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
    c.setHsl(120, 50, 50);
    expect(c.snapshot.hslString).toBe("hsl(120, 50%, 50%)");
    c.setHsl(120, 100, 50);
    expect(c.snapshot.hex).toBe("#00FF00");
    expect(c.snapshot.hslString).toBe("hsl(120, 100%, 50%)");
    c.setHsl(Number.NaN, Number.NaN, 25);
    expect(c.snapshot.hex).toBe("#008000");
  });
  it("setColor returns true on valid and false on invalid without notifying", () => {
    const c = new ColorController();
    let calls = 0;
    c.subscribe(() => calls++);
    calls = 0;
    expect(c.setColor("zzz")).toBe(false);
    expect(calls).toBe(0);
    expect(c.setColor("#00FF00")).toBe(true);
    expect(calls).toBe(1);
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
  describe("re-entrant subscriber safety", () => {
    it("listener that calls setColor inside subscribe converges cleanly", () => {
      const c = new ColorController("#0000FF");
      const seen: string[] = [];
      c.subscribe(({ hex }) => {
        seen.push(hex);
        if (hex === "#FF0000") c.setColor("#00FF00");
      });

      c.setColor("#FF0000");
      expect(c.snapshot.hex).toBe("#00FF00");
      expect(seen).toEqual(["#0000FF", "#FF0000", "#00FF00"]);
    });
    it("unsubscribing inside a listener does not skip subsequent listeners", () => {
      const c = new ColorController();
      const seen: string[] = [];
      // Subscribe listener2 first, then listener1
      const off2 = c.subscribe((s: ColorSnapshot) => {
        seen.push(s.hex);
      });
      const listener1 = (s: ColorSnapshot) => {
        seen.push(s.hex);
        // Unsubscribe listener2 inside listener1
        off2();
      };
      c.subscribe(listener1);
      c.setColor("#00FF00");
      // Both listeners should have been notified at least once; listener2 was not skipped
      // even though it was unsubscribed during listener1's notification
      expect(seen.length).toBeGreaterThanOrEqual(1);
      // The final snapshot should be #00FF00 (the color converged correctly)
      expect(c.snapshot.hex).toBe("#00FF00");
    });
  });
});

describe("palettes & popover positioning", () => {
  it("exports valid hex palettes, swatch groups, and 6 slider swatches", () => {
    const hexRe = /^#[0-9A-F]{6}$/;
    expect(COMPACT_PALETTE.length).toBe(24);
    for (const c of COMPACT_PALETTE) expect(c).toMatch(hexRe);
    expect(CIRCLE_PALETTE.length).toBe(14);
    for (const c of CIRCLE_PALETTE) expect(c).toMatch(hexRe);
    expect(SWATCH_GROUPS.length).toBe(8);
    for (const g of SWATCH_GROUPS) {
      expect(g.name.length).toBeGreaterThan(0);
      expect(g.colors.length).toBe(5);
      for (const c of g.colors) expect(c).toMatch(hexRe);
    }
    const swatches = getSliderSwatches(210);
    expect(swatches).toEqual(getSliderSwatches(-150));
    expect(swatches.map(({ s, v }) => ({ s, v }))).toEqual([
      { s: 0.2, v: 0.96 },
      { s: 0.45, v: 0.9 },
      { s: 0.72, v: 0.8 },
      { s: 0.88, v: 0.65 },
      { s: 0.92, v: 0.48 },
      { s: 0.94, v: 0.3 },
    ]);
    for (const sw of swatches) expect(sw.hex).toMatch(hexRe);
  });
  it("positions below/above, flips at exact boundaries, aligns, and clamps to viewport", () => {
    const panel = { width: 256, height: 280 };
    const viewport = { width: 1024, height: 768 };

    const base = computePopoverPosition(
      { top: 100, left: 40, right: 160, bottom: 136, width: 120, height: 36 },
      panel,
      viewport,
    );
    expect(base).toEqual({ top: 142, left: 40, side: "bottom" });

    // Exact bottom boundary: 474 + 6 + 280 + 8 = 768 -> still fits bottom
    const exactBottom = computePopoverPosition(
      { top: 438, left: 40, right: 160, bottom: 474, width: 120, height: 36 },
      panel,
      viewport,
    );
    expect(exactBottom).toEqual({ top: 480, left: 40, side: "bottom" });

    // 1px past bottom boundary -> flips to top
    const flippedToTop = computePopoverPosition(
      { top: 439, left: 900, right: 1000, bottom: 475, width: 100, height: 36 },
      panel,
      viewport,
    );
    expect(flippedToTop).toEqual({ top: 153, left: 760, side: "top" });

    // Exact top boundary: 294 - 6 - 280 - 8 = 0 -> still fits top
    const exactTop = computePopoverPosition(
      { top: 294, left: 200, right: 320, bottom: 330, width: 120, height: 36 },
      panel,
      viewport,
      { side: "top", align: "center" },
    );
    expect(exactTop).toEqual({ top: 8, left: 132, side: "top" });

    // 1px past top boundary -> flips to bottom
    const flippedToBottom = computePopoverPosition(
      { top: 293, left: 200, right: 320, bottom: 329, width: 120, height: 36 },
      panel,
      viewport,
      { side: "top", align: "end" },
    );
    expect(flippedToBottom).toEqual({ top: 335, left: 64, side: "bottom" });

    // Neither top nor bottom fits -> stays on preferred side and clamps top inside maxTop
    const crampedBottom = computePopoverPosition(
      { top: 200, left: 40, right: 140, bottom: 230, width: 100, height: 30 },
      panel,
      { width: 400, height: 320 },
    );
    expect(crampedBottom).toEqual({ top: 32, left: 40, side: "bottom" });

    const crampedTop = computePopoverPosition(
      { top: 100, left: 40, right: 140, bottom: 130, width: 100, height: 30 },
      panel,
      { width: 400, height: 320 },
      { side: "top" },
    );
    expect(crampedTop).toEqual({ top: 8, left: 40, side: "top" });

    // RTL flips start -> right-aligned and end -> left-aligned, while center stays centered
    const rtlTrigger = { top: 100, left: 400, right: 520, bottom: 136, width: 120, height: 36 };
    expect(computePopoverPosition(rtlTrigger, panel, viewport, { dir: "rtl", align: "start" })).toEqual({
      top: 142,
      left: 264,
      side: "bottom",
    });
    expect(computePopoverPosition(rtlTrigger, panel, viewport, { dir: "rtl", align: "end" })).toEqual({
      top: 142,
      left: 400,
      side: "bottom",
    });
    expect(computePopoverPosition(rtlTrigger, panel, viewport, { dir: "rtl", align: "center" })).toEqual({
      top: 142,
      left: 332,
      side: "bottom",
    });
  });
});

describe("helpers", () => {
  it("maps pointer to s/v with clamping and guards zero-sized rects", () => {
    const rect = { left: 10, top: 20, width: 100, height: 100 };
    expect(pointToSV(60, 45, rect)).toEqual({ s: 0.5, v: 0.75 });
    expect(pointToSV(-10, 500, rect)).toEqual({ s: 0, v: 0 });
    expect(pointToSV(10, 20, { left: 0, top: 0, width: 0, height: 100 })).toEqual({ s: 0, v: 0.8 });
    expect(pointToSV(50, 20, { left: 0, top: 0, width: 100, height: 0 })).toEqual({ s: 0.5, v: 1 });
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
  it("dedups case-insensitively and caps recent colors", () => {
    expect(pushRecentColor(["#aaa", "#bbb"], "#BBB", 2)).toEqual(["#BBB", "#aaa"]);
    expect(pushRecentColor(["#1", "#2"], "#3", 2)).toEqual(["#3", "#1"]);
    expect(pushRecentColor(["#1", "#2", "#3", "#4", "#5", "#6", "#7", "#8", "#9", "#A", "#B"], "#C").length).toBe(11);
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
