import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { expect, vi } from "vitest";
import { isEyeDropperSupported, pickWithEyeDropper, pushRecentColor } from "../extras";
import { type ColorPickerLabels, describeColor, getLabels, getLocaleDirection } from "../i18n";
import { CIRCLE_PALETTE, COMPACT_PALETTE, computePopoverPosition, getSliderSwatches, SWATCH_GROUPS } from "../palettes";

const feature = await loadFeature("./i18n-and-layout.feature");

describeFeature(feature, ({ Scenario }) => {
  Scenario("Resolving EN, KO, JA, ZH, and AR labels with RTL direction and custom overrides", ({ When, Then }) => {
    let en!: ColorPickerLabels;
    let ko!: ColorPickerLabels;
    let ja!: ColorPickerLabels;
    let zh!: ColorPickerLabels;
    let ar!: ColorPickerLabels;
    let fallback!: ColorPickerLabels;
    let custom!: ColorPickerLabels;

    When(
      "resolving labels for English, Korean, Japanese, Chinese, Arabic, unknown fallback, and partial overrides",
      () => {
        en = getLabels();
        ko = getLabels("ko");
        ja = getLabels("ja");
        zh = getLabels("zh");
        ar = getLabels("ar");
        fallback = getLabels("fr" as never);
        custom = getLabels("ko", { hueSlider: "커스텀 색상", describeColor: () => "사용자 색상" });
      },
    );

    Then("localized labels, locale directions, and formatter helpers match the selected locale", () => {
      expect(getLocaleDirection()).toBe("ltr");
      expect(getLocaleDirection("en")).toBe("ltr");
      expect(getLocaleDirection("ko")).toBe("ltr");
      expect(getLocaleDirection("ja")).toBe("ltr");
      expect(getLocaleDirection("zh")).toBe("ltr");
      expect(getLocaleDirection("ar")).toBe("rtl");
      for (const k of [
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
      ] as const) {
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
      expect(en.formatValue("oklch")).toBe("OKLCH color value");
      expect(en.selectColor("#3B82F6")).toBe("Select #3B82F6");
      expect(en.describeColor({ h: 0, s: 0.6, v: 0.7, a: 1 })).toBe("red");
      expect(ko.hueSlider).toBe("색상");
      expect(ko.formatValue("hex")).toBe("HEX 색상 값");
      expect(ko.selectColor("#3B82F6")).toBe("#3B82F6 선택");
      expect(ko.describeColor({ h: 0, s: 0.6, v: 0.7, a: 1 })).toBe("빨강");
      expect(ja.hueSlider).toBe("色相");
      expect(ja.formatValue("hex")).toBe("HEXカラー値");
      expect(ja.selectColor("#3B82F6")).toBe("#3B82F6を選択");
      expect(ja.describeColor({ h: 0, s: 0.6, v: 0.7, a: 1 })).toBe("赤");
      expect(zh.hueSlider).toBe("色相");
      expect(zh.formatValue("hex")).toBe("HEX 颜色值");
      expect(zh.selectColor("#3B82F6")).toBe("选择 #3B82F6");
      expect(zh.describeColor({ h: 0, s: 0.6, v: 0.7, a: 1 })).toBe("红色");
      expect(ar.hueSlider).toBe("درجة اللون");
      expect(ar.formatValue("hex")).toBe("قيمة اللون HEX");
      expect(ar.selectColor("#3B82F6")).toBe("اختيار #3B82F6");
      expect(ar.describeColor({ h: 0, s: 0.6, v: 0.7, a: 1 })).toBe("أحمر");
      expect(custom.hueSlider).toBe("커스텀 색상");
      expect(custom.alphaSlider).toBe("투명도");
      expect(custom.describeColor({ h: 0, s: 1, v: 1, a: 1 })).toBe("사용자 색상");
    });
  });

  Scenario(
    "Describing colors for screen readers across achromatic, chromatic, modifier, and alpha cases",
    ({ When, Then }) => {
      let descriptions: Record<string, string> = {};

      When(
        "describing black, white, grays, chromatic modifiers, and translucent colors across all supported locales",
        () => {
          descriptions = {
            blackEn: describeColor({ h: 0, s: 0, v: 0.05, a: 1 }),
            blackFallback: describeColor({ h: 0, s: 0, v: 0.05, a: 1 }, "fr" as never),
            blackKoAlpha: describeColor({ h: 0, s: 0, v: 0, a: 0.5 }, "ko"),
            blackJaAlpha: describeColor({ h: 0, s: 0, v: 0, a: 0.5 }, "ja"),
            blackZhAlpha: describeColor({ h: 0, s: 0, v: 0, a: 0.5 }, "zh"),
            blackArAlpha: describeColor({ h: 0, s: 0, v: 0, a: 0.5 }, "ar"),
            whiteEn: describeColor({ h: 0, s: 0.05, v: 0.95, a: 1 }, "en"),
            whiteKo: describeColor({ h: 0, s: 0, v: 1, a: 1 }, "ko"),
            whiteJa: describeColor({ h: 0, s: 0, v: 1, a: 1 }, "ja"),
            whiteZh: describeColor({ h: 0, s: 0, v: 1, a: 1 }, "zh"),
            whiteAr: describeColor({ h: 0, s: 0, v: 1, a: 1 }, "ar"),
            lightGrayEn: describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "en"),
            lightGrayKo: describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "ko"),
            lightGrayJa: describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "ja"),
            lightGrayZh: describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "zh"),
            lightGrayAr: describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "ar"),
            darkGrayEn: describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "en"),
            darkGrayKo: describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "ko"),
            darkGrayJa: describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "ja"),
            darkGrayZh: describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "zh"),
            darkGrayAr: describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "ar"),
            midGrayEnAlpha: describeColor({ h: 0, s: 0, v: 0.5, a: 0.4 }, "en"),
            midGrayKo: describeColor({ h: 0, s: 0, v: 0.5, a: 1 }, "ko"),
            midGrayJa: describeColor({ h: 0, s: 0, v: 0.5, a: 1 }, "ja"),
            midGrayZh: describeColor({ h: 0, s: 0, v: 0.5, a: 1 }, "zh"),
            midGrayAr: describeColor({ h: 0, s: 0, v: 0.5, a: 1 }, "ar"),
            plainBlueEn: describeColor({ h: 240, s: 0.6, v: 0.7, a: 1 }, "en"),
            vibrantBlueKo: describeColor({ h: -120, s: 0.9, v: 0.9, a: 1 }, "ko"),
            lightMutedRedEn: describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "en"),
            lightMutedRedKo: describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "ko"),
            lightMutedRedJa: describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "ja"),
            lightMutedRedZh: describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "zh"),
            lightMutedRedAr: describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "ar"),
            darkGreenEn: describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "en"),
            darkGreenKo: describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "ko"),
            darkGreenJa: describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "ja"),
            darkGreenZh: describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "zh"),
            darkGreenAr: describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "ar"),
            vibrantGreenEn: describeColor({ h: 120, s: 0.9, v: 0.6, a: 1 }, "en"),
            vibrantGreenJa: describeColor({ h: 120, s: 0.9, v: 0.6, a: 1 }, "ja"),
            vibrantGreenZh: describeColor({ h: 120, s: 0.9, v: 0.6, a: 1 }, "zh"),
            vibrantGreenAr: describeColor({ h: 120, s: 0.9, v: 0.6, a: 1 }, "ar"),
          };
        },
      );

      Then("describeColor returns accurate human-readable strings for all locales", () => {
        expect(descriptions.blackEn).toBe("black");
        expect(descriptions.blackFallback).toBe("black");
        expect(descriptions.blackKoAlpha).toBe("검정, 투명도 50%");
        expect(descriptions.blackJaAlpha).toBe("黒、不透明度50%");
        expect(descriptions.blackZhAlpha).toBe("黑色，不透明度 50%");
        expect(descriptions.blackArAlpha).toBe("أسود، شفافية 50%");
        expect(descriptions.whiteEn).toBe("white");
        expect(descriptions.whiteKo).toBe("흰색");
        expect(descriptions.whiteJa).toBe("白");
        expect(descriptions.whiteZh).toBe("白色");
        expect(descriptions.whiteAr).toBe("أبيض");
        expect(descriptions.lightGrayEn).toBe("light gray");
        expect(descriptions.lightGrayKo).toBe("밝은 회색");
        expect(descriptions.lightGrayJa).toBe("明るいグレー");
        expect(descriptions.lightGrayZh).toBe("浅灰");
        expect(descriptions.lightGrayAr).toBe("رمادي فاتح");
        expect(descriptions.darkGrayEn).toBe("dark gray");
        expect(descriptions.darkGrayKo).toBe("어두운 회색");
        expect(descriptions.darkGrayJa).toBe("暗いグレー");
        expect(descriptions.darkGrayZh).toBe("深灰");
        expect(descriptions.darkGrayAr).toBe("رمادي داكن");
        expect(descriptions.midGrayEnAlpha).toBe("gray, 40% opacity");
        expect(descriptions.midGrayKo).toBe("회색");
        expect(descriptions.midGrayJa).toBe("グレー");
        expect(descriptions.midGrayZh).toBe("灰色");
        expect(descriptions.midGrayAr).toBe("رمادي");
        expect(descriptions.plainBlueEn).toBe("blue");
        expect(descriptions.vibrantBlueKo).toBe("선명한 파랑");
        expect(descriptions.lightMutedRedEn).toBe("light muted red");
        expect(descriptions.lightMutedRedKo).toBe("밝은 연한 빨강");
        expect(descriptions.lightMutedRedJa).toBe("明るい淡い赤");
        expect(descriptions.lightMutedRedZh).toBe("浅柔和红色");
        expect(descriptions.lightMutedRedAr).toBe("أحمر فاتح باهت");
        expect(descriptions.darkGreenEn).toBe("dark green");
        expect(descriptions.darkGreenKo).toBe("어두운 초록");
        expect(descriptions.darkGreenJa).toBe("暗い緑");
        expect(descriptions.darkGreenZh).toBe("深绿色");
        expect(descriptions.darkGreenAr).toBe("أخضر داكن");
        expect(descriptions.vibrantGreenEn).toBe("vibrant green");
        expect(descriptions.vibrantGreenJa).toBe("鮮やかな緑");
        expect(descriptions.vibrantGreenZh).toBe("鲜艳绿色");
        expect(descriptions.vibrantGreenAr).toBe("أخضر زاهٍ");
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
          zh: [
            "红色",
            "橙色",
            "黄色",
            "黄绿色",
            "绿色",
            "青绿色",
            "青色",
            "天蓝色",
            "蓝色",
            "紫色",
            "洋红色",
            "玫红色",
          ],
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
      });
    },
  );

  Scenario("Computing popover placement with side flipping, alignment, and viewport clamping", ({ When, Then }) => {
    let placements: Record<string, { top: number; left: number; side: "bottom" | "top" }> = {};

    When("computing popover positions across bottom, top, center, end, and cramped viewports", () => {
      const panel = { width: 256, height: 280 };
      const viewport = { width: 1024, height: 768 };
      placements = {
        defaultBottom: computePopoverPosition(
          { top: 100, left: 40, right: 160, bottom: 136, width: 120, height: 36 },
          panel,
          viewport,
        ),
        flipToTop: computePopoverPosition(
          { top: 680, left: 900, right: 1000, bottom: 716, width: 100, height: 36 },
          panel,
          viewport,
        ),
        flipToBottom: computePopoverPosition(
          { top: 20, left: 200, right: 300, bottom: 56, width: 100, height: 36 },
          panel,
          viewport,
          { side: "top", align: "center" },
        ),
        endAligned: computePopoverPosition(
          { top: 400, left: 500, right: 620, bottom: 436, width: 120, height: 36 },
          panel,
          viewport,
          { side: "top", align: "end", sideOffset: 10, collisionPadding: 12 },
        ),
        cramped: computePopoverPosition({ top: 100, left: 10, right: 90, bottom: 130, width: 80, height: 30 }, panel, {
          width: 200,
          height: 200,
        }),
        rtlStart: computePopoverPosition(
          { top: 100, left: 400, right: 520, bottom: 136, width: 120, height: 36 },
          panel,
          viewport,
          { align: "start", dir: "rtl" },
        ),
        rtlEnd: computePopoverPosition(
          { top: 100, left: 400, right: 520, bottom: 136, width: 120, height: 36 },
          panel,
          viewport,
          { align: "end", dir: "rtl" },
        ),
      };
    });

    Then("computePopoverPosition flips sides when space is tight and clamps coordinates inside padding", () => {
      expect(placements.defaultBottom).toEqual({ top: 142, left: 40, side: "bottom" });
      expect(placements.flipToTop).toEqual({ top: 394, left: 760, side: "top" });
      expect(placements.flipToBottom).toEqual({ top: 62, left: 122, side: "bottom" });
      expect(placements.endAligned).toEqual({ top: 110, left: 364, side: "top" });
      expect(placements.cramped).toEqual({ top: 8, left: 8, side: "bottom" });
      expect(placements.rtlStart).toEqual({ top: 142, left: 264, side: "bottom" });
      expect(placements.rtlEnd).toEqual({ top: 142, left: 400, side: "bottom" });
    });
  });

  Scenario("Generating palettes, managing recent colors, and handling EyeDropper availability", ({ When, Then }) => {
    let swatchesNeg: { hex: string; s: number; v: number }[] = [];
    let swatchesPos: { hex: string; s: number; v: number }[] = [];
    let recentsDedup: string[] = [];
    let recentsDefaultCap: string[] = [];
    let eyeDropperResults: {
      unsupported: boolean;
      unsupportedVal: string | null;
      supported: boolean;
      picked: string | null;
      aborted: string | null;
    } = { unsupported: false, unsupportedVal: null, supported: false, picked: null, aborted: null };

    When("generating slider swatches and updating recent color lists", () => {
      swatchesNeg = getSliderSwatches(-150);
      swatchesPos = getSliderSwatches(210);
      recentsDedup = pushRecentColor(["#AAA", "#BBB", "#CCC"], "#bbb", 2);
      recentsDefaultCap = pushRecentColor(["#1", "#2", "#3", "#4", "#5", "#6", "#7", "#8", "#9", "#A", "#B"], "#C");
    });

    Then("swatches wrap negative hues and pushRecentColor deduplicates and caps entries", () => {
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
      expect(swatchesNeg).toEqual(swatchesPos);
      expect(swatchesNeg.length).toBe(6);
      expect(swatchesNeg.map(({ s, v }) => ({ s, v }))).toEqual([
        { s: 0.2, v: 0.96 },
        { s: 0.45, v: 0.9 },
        { s: 0.72, v: 0.8 },
        { s: 0.88, v: 0.65 },
        { s: 0.92, v: 0.48 },
        { s: 0.94, v: 0.3 },
      ]);
      for (const sw of swatchesNeg) expect(sw.hex).toMatch(hexRe);
      expect(recentsDedup).toEqual(["#BBB", "#AAA"]);
      expect(recentsDefaultCap.length).toBe(11);
      expect(recentsDefaultCap[0]).toBe("#C");
    });

    When("invoking EyeDropper when unsupported, resolved, and aborted", async () => {
      const unsupported = isEyeDropperSupported();
      const unsupportedVal = await pickWithEyeDropper();
      const open = vi.fn().mockResolvedValueOnce({ sRGBHex: "#112233" }).mockRejectedValueOnce(new Error("Abort"));
      (window as unknown as { EyeDropper?: unknown }).EyeDropper = class {
        open = open;
      };
      const supported = isEyeDropperSupported();
      const picked = await pickWithEyeDropper();
      const aborted = await pickWithEyeDropper();
      delete (window as unknown as Record<string, unknown>).EyeDropper;
      eyeDropperResults = { unsupported, unsupportedVal, supported, picked, aborted };
    });

    Then("EyeDropper helpers report support accurately and return the picked hex or null", () => {
      expect(eyeDropperResults).toEqual({
        unsupported: false,
        unsupportedVal: null,
        supported: true,
        picked: "#112233",
        aborted: null,
      });
    });
  });
});
