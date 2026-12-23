import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { expect } from "vitest";
import {
  type ContrastReport,
  clamp,
  formatHsl,
  formatOklch,
  formatRgb,
  getContrastColor,
  getContrastRatio,
  getContrastReport,
  getRelativeLuminance,
  hslToHsv,
  hsvToHsl,
  hsvToRgb,
  isSameColor,
  oklchToRgb,
  parseColor,
  type Rgba,
  rgbaToHex,
  rgbToHsv,
  rgbToOklch,
} from "../convert";

const feature = await loadFeature("./color-conversion.feature");

describeFeature(feature, ({ Scenario }) => {
  Scenario("Parsing HEX, RGB, HSL, OKLCH, and transparent color strings", ({ When, Then }) => {
    let validResults: Record<string, Rgba | null> = {};
    let invalidResults: (Rgba | null)[] = [];

    When("parsing valid CSS color strings across HEX, RGB, HSL, OKLCH, and transparent formats", () => {
      validResults = {
        hex3: parseColor("  #f0a  "),
        hex4: parseColor("#f008"),
        hex6NoHash: parseColor("00FF80"),
        hex8: parseColor("#0000FF80"),
        rgbComma: parseColor("rgb(10, 200, 30)"),
        rgbaDecimal: parseColor("rgba(10, 20, 30, 0.25)"),
        rgbaDotDecimal: parseColor("rgba(10, 20, 30, .5)"),
        rgbSpacePct: parseColor("rgb(255 0 128 / 50%)"),
        rgbClamp: parseColor("rgb(999, 0, 128)"),
        hslMidSat: parseColor("hsl(120, 50%, 50%)"),
        hslDeg: parseColor("hsl(-120deg, 100%, 50%)"),
        hslaDecimal: parseColor("hsla(120, 100%, 50%, 0.4)"),
        hslSpacePct: parseColor("hsl(240 100% 50% / 50%)"),
        oklchDecimal: parseColor("oklch(0.623 0.188 259.8)"),
        oklchPctAlphaPct: parseColor("oklch(62.3% 0.188 259.8deg / 50%)"),
        oklchAlphaDec: parseColor("oklch(.5 .1 120 / 0.25)"),
        transparent: parseColor("  TRANSPARENT  "),
      };
    });

    Then("each parsed RGBA result matches its expected channels and alpha", () => {
      expect(validResults.hex3).toEqual({ r: 255, g: 0, b: 170, a: 1 });
      expect(validResults.hex4?.r).toBe(255);
      expect(validResults.hex4?.a).toBeCloseTo(0x88 / 255, 4);
      expect(validResults.hex6NoHash).toEqual({ r: 0, g: 255, b: 128, a: 1 });
      expect(validResults.hex8?.b).toBe(255);
      expect(validResults.hex8?.a).toBeCloseTo(0x80 / 255, 4);
      expect(validResults.rgbComma).toEqual({ r: 10, g: 200, b: 30, a: 1 });
      expect(validResults.rgbaDecimal).toEqual({ r: 10, g: 20, b: 30, a: 0.25 });
      expect(validResults.rgbaDotDecimal).toEqual({ r: 10, g: 20, b: 30, a: 0.5 });
      expect(validResults.rgbSpacePct).toEqual({ r: 255, g: 0, b: 128, a: 0.5 });
      expect(validResults.rgbClamp).toEqual({ r: 255, g: 0, b: 128, a: 1 });
      expect(validResults.hslMidSat).toEqual({ r: 64, g: 191, b: 64, a: 1 });
      expect(validResults.hslDeg).toEqual({ r: 0, g: 0, b: 255, a: 1 });
      expect(validResults.hslaDecimal).toEqual({ r: 0, g: 255, b: 0, a: 0.4 });
      expect(validResults.hslSpacePct).toEqual({ r: 0, g: 0, b: 255, a: 0.5 });
      expect(validResults.oklchDecimal?.b).toBeGreaterThan(220);
      expect(validResults.oklchDecimal?.a).toBe(1);
      expect(validResults.oklchPctAlphaPct?.a).toBeCloseTo(0.5, 4);
      expect(validResults.oklchAlphaDec?.a).toBeCloseTo(0.25, 4);
      expect(validResults.transparent).toEqual({ r: 0, g: 0, b: 0, a: 0 });
    });

    When("parsing invalid color strings", () => {
      invalidResults = [
        parseColor(""),
        parseColor("#12"),
        parseColor("#12345"),
        parseColor("foo #ff0000"),
        parseColor("#ff0000 bar"),
        parseColor("rgb(1, 2)"),
        parseColor("x rgb(1, 2, 3)"),
        parseColor("rgb(1, 2, 3) x"),
        parseColor("hsl(10, 20)"),
        parseColor("x hsl(0, 50%, 50%)"),
        parseColor("hsl(0, 50%, 50%) x"),
        parseColor("oklch(0.5 0.1)"),
        parseColor("x oklch(0.5 0.1 120)"),
        parseColor("oklch(0.5 0.1 120) x"),
        parseColor("not-a-color"),
      ];
    });

    Then("parseColor returns null", () => {
      expect(invalidResults.every((r) => r === null)).toBe(true);
    });
  });

  Scenario(
    "Converting across HSV, RGB, HSL, and OKLCH spaces preserves fidelity and hue hints",
    ({ When, Then, And }) => {
      let sectorRoundTrips: Array<{ input: number; out: number }> = [];
      let grayHsv = { h: 0, s: 0, v: 0, a: 1 };
      let blackHsv = { h: 0, s: 0, v: 0, a: 1 };
      let hslEndpoints: Array<{ l: number; s: number; v: number }> = [];
      let oklchRoundTrips: Array<{ src: Rgba; back: Rgba }> = [];
      let achromaticOklch = { l: 0, c: 0, h: 0, a: 1 };
      let clampedOklchRgb = { r: 0, g: 0, b: 0, a: 1 };

      When("converting HSV colors across all six hue sectors including negative angles", () => {
        sectorRoundTrips = [-60, 0, 30, 90, 150, 210, 270, 330].map((h) => {
          const rgb = hsvToRgb({ h, s: 0.8, v: 0.75, a: 1 });
          const back = rgbToHsv(rgb);
          return { input: ((h % 360) + 360) % 360, out: back.h };
        });
        grayHsv = rgbToHsv({ r: 128, g: 128, b: 128, a: 1 }, 215);
        blackHsv = rgbToHsv({ r: 0, g: 0, b: 0, a: 1 }, 145);
      });

      Then("hsvToRgb and rgbToHsv round-trip accurately", () => {
        for (const item of sectorRoundTrips) {
          const diff = Math.min(Math.abs(item.out - item.input), 360 - Math.abs(item.out - item.input));
          expect(diff).toBeLessThan(2);
        }
      });

      And("rgbToHsv preserves the hue hint on achromatic colors", () => {
        expect(grayHsv.h).toBe(215);
        expect(grayHsv.s).toBe(0);
        expect(blackHsv.h).toBe(145);
        expect(blackHsv.s).toBe(0);
        expect(blackHsv.v).toBe(0);
      });

      When("converting between HSV and HSL including black and white endpoints", () => {
        const cases = [
          { h: 0, s: 0, v: 0, a: 1 },
          { h: 0, s: 0, v: 1, a: 1 },
          { h: 210, s: 0.67, v: 0.6, a: 0.8 },
        ];
        hslEndpoints = cases.map((c) => {
          const hsl = hsvToHsl(c);
          const back = hslToHsv(hsl);
          return { l: hsl.l, s: back.s, v: back.v };
        });
      });

      Then("hsvToHsl and hslToHsv round-trip accurately", () => {
        expect(hslEndpoints[0]).toEqual({ l: 0, s: 0, v: 0 });
        expect(hslEndpoints[1]).toEqual({ l: 1, s: 0, v: 1 });
        expect(hslEndpoints[2]?.s).toBeCloseTo(0.67, 4);
        expect(hslEndpoints[2]?.v).toBeCloseTo(0.6, 4);
      });

      When("converting between RGB and OKLCH including achromatic hue hints and out-of-gamut clamping", () => {
        const samples: Rgba[] = [
          { r: 59, g: 130, b: 246, a: 1 },
          { r: 16, g: 185, b: 129, a: 0.7 },
          { r: 5, g: 5, b: 5, a: 1 },
          { r: 255, g: 255, b: 255, a: 1 },
        ];
        oklchRoundTrips = samples.map((src) => ({ src, back: oklchToRgb(rgbToOklch(src)) }));
        achromaticOklch = rgbToOklch({ r: 120, g: 120, b: 120, a: 1 }, -30);
        clampedOklchRgb = oklchToRgb({ l: 0.8, c: 0.9, h: -40, a: 2 });
      });

      Then("rgbToOklch and oklchToRgb remain within sRGB tolerance", () => {
        for (const { src, back } of oklchRoundTrips) {
          expect(Math.abs(back.r - src.r)).toBeLessThanOrEqual(2);
          expect(Math.abs(back.g - src.g)).toBeLessThanOrEqual(2);
          expect(Math.abs(back.b - src.b)).toBeLessThanOrEqual(2);
          expect(back.a).toBeCloseTo(src.a, 4);
        }
        expect(achromaticOklch.h).toBe(330);
        expect(clampedOklchRgb.r).toBeGreaterThanOrEqual(0);
        expect(clampedOklchRgb.r).toBeLessThanOrEqual(255);
        expect(clampedOklchRgb.a).toBe(1);
      });
    },
  );

  Scenario("Formatting HEX, RGB, HSL, and OKLCH strings respects alpha and clamping", ({ When, Then, And }) => {
    let formatted: Record<string, string> = {};

    When("formatting opaque and translucent colors in HEX, RGB, HSL, and OKLCH", () => {
      formatted = {
        hexOpaque: rgbaToHex({ r: 51, g: 102, b: 153, a: 1 }, true),
        hexAlphaOff: rgbaToHex({ r: 51, g: 102, b: 153, a: 0.5 }, false),
        hexAlphaOn: rgbaToHex({ r: 255, g: 0, b: 0, a: 0.5 }, true),
        rgbOpaque: formatRgb({ r: 10, g: 20, b: 30, a: 1 }),
        rgbAlpha: formatRgb({ r: 10, g: 20, b: 30, a: 0.456 }),
        hslOpaque: formatHsl({ h: 210.4, s: 0.5, l: 0.4, a: 1 }),
        hslAlpha: formatHsl({ h: 210, s: 0.5, l: 0.4, a: 0.254 }),
        oklchOpaque: formatOklch({ l: 0.6234, c: 0.1884, h: -10.24, a: 1 }),
        oklchAlpha: formatOklch({ l: 0.5, c: 0.1, h: 120, a: 0.5 }),
      };
    });

    Then("opaque outputs omit alpha and translucent outputs include rounded alpha", () => {
      expect(formatted.hexOpaque).toBe("#336699");
      expect(formatted.hexAlphaOff).toBe("#336699");
      expect(formatted.hexAlphaOn).toBe("#FF000080");
      expect(formatted.rgbOpaque).toBe("rgb(10, 20, 30)");
      expect(formatted.rgbAlpha).toBe("rgba(10, 20, 30, 0.46)");
      expect(formatted.hslOpaque).toBe("hsl(210, 50%, 40%)");
      expect(formatted.hslAlpha).toBe("hsla(210, 50%, 40%, 0.25)");
      expect(formatted.oklchOpaque).toBe("oklch(0.623 0.188 349.8)");
      expect(formatted.oklchAlpha).toBe("oklch(0.5 0.1 120 / 0.5)");
    });

    And("clamp guards NaN, Infinity, and out-of-range numbers", () => {
      expect(clamp(Number.NaN, 5, 10)).toBe(5);
      expect(clamp(Number.POSITIVE_INFINITY, 5, 10)).toBe(5);
      expect(clamp(Number.NEGATIVE_INFINITY, 5, 10)).toBe(5);
      expect(clamp(-5, 0, 100)).toBe(0);
      expect(clamp(150, 0, 100)).toBe(100);
      expect(clamp(42, 0, 100)).toBe(42);
    });
  });

  Scenario(
    "Computing WCAG 2.1 luminance, contrast ratio, compliance levels, and readable foregrounds",
    ({ When, Then }) => {
      let reports: Record<string, ContrastReport | null> = {};
      let fgChoices: Record<string, "#000000" | "#FFFFFF"> = {};
      let comparisons: Record<string, boolean> = {};

      When("evaluating WCAG contrast reports across AAA, AA, AA Large, Fail, and invalid inputs", () => {
        reports = {
          aaa: getContrastReport("#000000", "#FFFFFF"),
          aa: getContrastReport("#767676", "#FFFFFF"),
          aaLarge: getContrastReport("#949494", "#FFFFFF"),
          fail: getContrastReport("#CCCCCC", "#FFFFFF"),
          objectInput: getContrastReport({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }),
          invalidFg: getContrastReport("invalid", "#FFFFFF"),
          invalidBg: getContrastReport("#000000", "invalid"),
        };
      });

      Then("each report exposes the expected ratio, level, and pass flags", () => {
        expect(getRelativeLuminance({ r: 0, g: 0, b: 0 })).toBe(0);
        expect(getRelativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 5);
        expect(getContrastRatio("#FFFFFF", "#000000")).toBe(21);
        expect(reports.aaa).toEqual({ ratio: 21, level: "AAA", aa: true, aaLarge: true, aaa: true });
        expect(reports.aa?.level).toBe("AA");
        expect(reports.aa?.aa).toBe(true);
        expect(reports.aa?.aaa).toBe(false);
        expect(reports.aaLarge?.level).toBe("AA Large");
        expect(reports.aaLarge?.aaLarge).toBe(true);
        expect(reports.aaLarge?.aa).toBe(false);
        expect(reports.fail?.level).toBe("Fail");
        expect(reports.fail?.aaLarge).toBe(false);
        expect(reports.objectInput?.ratio).toBe(21);
        expect(reports.invalidFg).toBeNull();
        expect(reports.invalidBg).toBeNull();
      });

      When("choosing a readable foreground color with getContrastColor", () => {
        fgChoices = {
          white: getContrastColor("#FFFFFF"),
          cream: getContrastColor("#FEF3C7"),
          black: getContrastColor("#000000"),
          blue: getContrastColor("#3B82F6"),
          rgbObj: getContrastColor({ r: 255, g: 255, b: 255 }),
          invalid: getContrastColor("nope"),
        };
      });

      Then(
        "light backgrounds return black, dark or vibrant mid-tone backgrounds return white, and invalid inputs default to white",
        () => {
          expect(fgChoices.white).toBe("#000000");
          expect(fgChoices.cream).toBe("#000000");
          expect(fgChoices.black).toBe("#FFFFFF");
          expect(fgChoices.blue).toBe("#FFFFFF");
          expect(fgChoices.rgbObj).toBe("#000000");
          expect(fgChoices.invalid).toBe("#FFFFFF");
        },
      );

      When("comparing colors with isSameColor", () => {
        comparisons = {
          hexAndRgb: isSameColor("#ff0000", "rgb(255, 0, 0)"),
          diffRgb: isSameColor("#ff0000", "#00ff00"),
          diffAlphaIgnored: isSameColor("#ff000080", "#FF0000", false),
          diffAlphaChecked: isSameColor("#ff000080", "#FF0000", true),
          sameAlphaChecked: isSameColor("#ff000080", "rgba(255, 0, 0, 0.502)", true),
          invalidSame: isSameColor("  foo  ", "FOO"),
          invalidDiff: isSameColor("foo", "bar"),
        };
      });

      Then(
        "RGB equality ignores format differences while checkAlpha enforces alpha equality and invalid inputs compare case-insensitively",
        () => {
          expect(comparisons.hexAndRgb).toBe(true);
          expect(comparisons.diffRgb).toBe(false);
          expect(comparisons.diffAlphaIgnored).toBe(true);
          expect(comparisons.diffAlphaChecked).toBe(false);
          expect(comparisons.sameAlphaChecked).toBe(true);
          expect(comparisons.invalidSame).toBe(true);
          expect(comparisons.invalidDiff).toBe(false);
        },
      );
    },
  );
});
