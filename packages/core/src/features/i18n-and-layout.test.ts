import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { expect, vi } from "vitest";
import { isEyeDropperSupported, pickWithEyeDropper, pushRecentColor } from "../extras";
import { type ColorPickerLabels, describeColor, getLabels } from "../i18n";
import { CIRCLE_PALETTE, COMPACT_PALETTE, computePopoverPosition, getSliderSwatches, SWATCH_GROUPS } from "../palettes";

const feature = await loadFeature("./i18n-and-layout.feature");

describeFeature(feature, ({ Scenario }) => {
  Scenario("Resolving EN and KO labels with custom overrides", ({ When, Then }) => {
    let en!: ColorPickerLabels;
    let ko!: ColorPickerLabels;
    let custom!: ColorPickerLabels;

    When("resolving labels for English, Korean, and partial overrides", () => {
      en = getLabels();
      ko = getLabels("ko");
      custom = getLabels("ko", { hueSlider: "커스텀 색상" });
    });

    Then("localized labels and formatter helpers match the selected locale", () => {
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
      ] as const) {
        expect(en[k].length).toBeGreaterThan(0);
        expect(ko[k].length).toBeGreaterThan(0);
        expect(en[k]).not.toBe(ko[k]);
      }
      expect(en.hueSlider).toBe("Hue");
      expect(en.formatValue("oklch")).toBe("OKLCH color value");
      expect(en.selectColor("#3B82F6")).toBe("Select #3B82F6");
      expect(ko.hueSlider).toBe("색상");
      expect(ko.formatValue("hex")).toBe("HEX 색상 값");
      expect(ko.selectColor("#3B82F6")).toBe("#3B82F6 선택");
      expect(custom.hueSlider).toBe("커스텀 색상");
      expect(custom.alphaSlider).toBe("투명도");
    });
  });

  Scenario(
    "Describing colors for screen readers across achromatic, chromatic, modifier, and alpha cases",
    ({ When, Then }) => {
      let descriptions: Record<string, string> = {};

      When("describing black, white, grays, chromatic modifiers, and translucent colors in English and Korean", () => {
        descriptions = {
          blackEn: describeColor({ h: 0, s: 0, v: 0.05, a: 1 }),
          blackKoAlpha: describeColor({ h: 0, s: 0, v: 0, a: 0.5 }, "ko"),
          whiteEn: describeColor({ h: 0, s: 0.05, v: 0.95, a: 1 }, "en"),
          whiteKo: describeColor({ h: 0, s: 0, v: 1, a: 1 }, "ko"),
          lightGrayEn: describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "en"),
          lightGrayKo: describeColor({ h: 0, s: 0, v: 0.8, a: 1 }, "ko"),
          darkGrayEn: describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "en"),
          darkGrayKo: describeColor({ h: 0, s: 0, v: 0.25, a: 1 }, "ko"),
          midGrayEnAlpha: describeColor({ h: 0, s: 0, v: 0.5, a: 0.4 }, "en"),
          midGrayKo: describeColor({ h: 0, s: 0, v: 0.5, a: 1 }, "ko"),
          plainBlueEn: describeColor({ h: 240, s: 0.6, v: 0.7, a: 1 }, "en"),
          vibrantBlueKo: describeColor({ h: -120, s: 0.9, v: 0.9, a: 1 }, "ko"),
          lightMutedRedEn: describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "en"),
          lightMutedRedKo: describeColor({ h: 0, s: 0.25, v: 0.9, a: 1 }, "ko"),
          darkGreenEn: describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "en"),
          darkGreenKo: describeColor({ h: 120, s: 0.9, v: 0.25, a: 1 }, "ko"),
          vibrantGreenEn: describeColor({ h: 120, s: 0.9, v: 0.6, a: 1 }, "en"),
        };
      });

      Then("describeColor returns accurate human-readable strings for both locales", () => {
        expect(descriptions.blackEn).toBe("black");
        expect(descriptions.blackKoAlpha).toBe("검정, 투명도 50%");
        expect(descriptions.whiteEn).toBe("white");
        expect(descriptions.whiteKo).toBe("흰색");
        expect(descriptions.lightGrayEn).toBe("light gray");
        expect(descriptions.lightGrayKo).toBe("밝은 회색");
        expect(descriptions.darkGrayEn).toBe("dark gray");
        expect(descriptions.darkGrayKo).toBe("어두운 회색");
        expect(descriptions.midGrayEnAlpha).toBe("gray, 40% opacity");
        expect(descriptions.midGrayKo).toBe("회색");
        expect(descriptions.plainBlueEn).toBe("blue");
        expect(descriptions.vibrantBlueKo).toBe("선명한 파랑");
        expect(descriptions.lightMutedRedEn).toBe("light muted red");
        expect(descriptions.lightMutedRedKo).toBe("밝은 연한 빨강");
        expect(descriptions.darkGreenEn).toBe("dark green");
        expect(descriptions.darkGreenKo).toBe("어두운 초록");
        expect(descriptions.vibrantGreenEn).toBe("vibrant green");
        const enHues = [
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
        ];
        const koHues = ["빨강", "주황", "노랑", "연두", "초록", "청록", "시안", "하늘", "파랑", "보라", "자홍", "로즈"];
        for (let i = 0; i < 12; i++) {
          expect(describeColor({ h: i * 30, s: 0.6, v: 0.7, a: 1 }, "en")).toBe(enHues[i]);
          expect(describeColor({ h: i * 30, s: 0.6, v: 0.7, a: 1 }, "ko")).toBe(koHues[i]);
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
      };
    });

    Then("computePopoverPosition flips sides when space is tight and clamps coordinates inside padding", () => {
      expect(placements.defaultBottom).toEqual({ top: 142, left: 40, side: "bottom" });
      expect(placements.flipToTop).toEqual({ top: 394, left: 760, side: "top" });
      expect(placements.flipToBottom).toEqual({ top: 62, left: 122, side: "bottom" });
      expect(placements.endAligned).toEqual({ top: 110, left: 364, side: "top" });
      expect(placements.cramped).toEqual({ top: 8, left: 8, side: "bottom" });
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
