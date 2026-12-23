import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { expect } from "vitest";
import {
  ColorController,
  formatSnapshot,
  pointToSV,
  pointToWheelHue,
  stepChannelFromKey,
  stepHueFromKey,
  stepSVFromKey,
  wheelHueThumbPosition,
} from "../controller";

const feature = await loadFeature("./controller-interaction.feature");

describeFeature(feature, ({ Scenario }) => {
  Scenario("ColorController initializes safely and manages subscriptions", ({ When, Then }) => {
    let defaultCtrl: ColorController;
    let validCtrl: ColorController;
    let invalidCtrl: ColorController;
    let seen: string[] = [];
    let invalidResult = true;

    When("creating a controller with default, valid, and invalid initial strings", () => {
      defaultCtrl = new ColorController();
      validCtrl = new ColorController("#10B981");
      invalidCtrl = new ColorController("not-a-color");
    });

    Then("default and invalid inputs fall back to red while valid inputs initialize cleanly", () => {
      expect(defaultCtrl.snapshot.hex).toBe("#FF0000");
      expect(invalidCtrl.snapshot.hex).toBe("#FF0000");
      expect(validCtrl.snapshot.hex).toBe("#10B981");
    });

    When("subscribing, updating valid and invalid colors, and unsubscribing", () => {
      seen = [];
      const off = defaultCtrl.subscribe((snap) => seen.push(snap.hex));
      invalidResult = defaultCtrl.setColor("zzz");
      expect(defaultCtrl.setColor("#00FF00")).toBe(true);
      off();
      defaultCtrl.setColor("#0000FF");
    });

    Then("subscribers receive initial and valid updates only and stop receiving updates after unsubscribing", () => {
      expect(invalidResult).toBe(false);
      expect(seen).toEqual(["#FF0000", "#00FF00"]);
    });
  });

  Scenario(
    "ColorController channel setters clamp inputs, preserve hue, and guard NaN values",
    ({ Given, When, Then }) => {
      let ctrl: ColorController;
      let formats: Record<string, string> = {};

      Given('a controller initialized to "#336699"', () => {
        ctrl = new ColorController("#336699");
      });

      When("updating SV, hue, alpha, RGB, HSL, and OKLCH including non-finite values", () => {
        ctrl.setHue(120);
        ctrl.setSV(0, 0.5);
        expect(ctrl.snapshot.hsva.h).toBe(120);
        ctrl.setSV(2, -1);
        expect(ctrl.snapshot.hsva.s).toBe(1);
        expect(ctrl.snapshot.hsva.v).toBe(0);

        ctrl.setColor("#336699");
        ctrl.setAlpha(0.5);
        ctrl.setRgb(Number.NaN, 128, Number.POSITIVE_INFINITY);
        expect(ctrl.snapshot.rgba).toEqual({ r: 51, g: 128, b: 153, a: 0.5 });

        ctrl.setHsl(120, 100, 50);
        expect(ctrl.snapshot.hex).toBe("#00FF00");
        ctrl.setHsl(Number.NaN, Number.NaN, 25);
        expect(ctrl.snapshot.hex).toBe("#008000");

        ctrl.setOklch(70, 0.15, -30);
        expect(ctrl.snapshot.oklcha.h).toBeCloseTo(330, 0);
        const prevOklch = ctrl.snapshot.oklcha;
        ctrl.setOklch(Number.NaN, Number.NaN, Number.NaN);
        expect(ctrl.snapshot.oklcha.l).toBeCloseTo(prevOklch.l, 2);

        formats = {
          hex: formatSnapshot(ctrl.snapshot),
          hexa: formatSnapshot(ctrl.snapshot, "hex", true),
          rgb: formatSnapshot(ctrl.snapshot, "rgb", true),
          hsl: formatSnapshot(ctrl.snapshot, "hsl", true),
          oklch: formatSnapshot(ctrl.snapshot, "oklch", true),
        };
      });

      Then("each setter preserves valid untouched channels and formats snapshots across all output formats", () => {
        expect(formats.hex).toBe(ctrl.snapshot.hex);
        expect(formats.hexa).toBe(ctrl.snapshot.hexa);
        expect(formats.rgb).toBe(ctrl.snapshot.rgbString);
        expect(formats.hsl).toBe(ctrl.snapshot.hslString);
        expect(formats.oklch).toBe(ctrl.snapshot.oklchString);
        expect(formats.hexa.length).toBe(9);
      });
    },
  );

  Scenario("Pointer and keyboard helpers control the 2D saturation-value area", ({ When, Then }) => {
    let pointerResults: Record<string, { s: number; v: number }> = {};
    let keyResults: Record<string, { s: number; v: number } | null> = {};

    When("mapping pointer coordinates to SV including boundaries and zero-sized rectangles", () => {
      const rect = { left: 10, top: 20, width: 100, height: 200 };
      pointerResults = {
        mid: pointToSV(60, 70, rect),
        clamped: pointToSV(-50, 500, rect),
        zero: pointToSV(10, 20, { left: 0, top: 0, width: 0, height: 0 }),
      };
    });

    Then("pointToSV clamps saturation and value safely", () => {
      expect(pointerResults.mid).toEqual({ s: 0.5, v: 0.75 });
      expect(pointerResults.clamped).toEqual({ s: 0, v: 0 });
      expect(pointerResults.zero).toEqual({ s: 0, v: 1 });
    });

    When("stepping SV via all supported keyboard keys with and without Shift", () => {
      const base = { h: 120, s: 0.5, v: 0.5, a: 1 };
      keyResults = {
        right: stepSVFromKey("ArrowRight", base),
        leftShift: stepSVFromKey("ArrowLeft", base, true),
        up: stepSVFromKey("ArrowUp", base),
        downShift: stepSVFromKey("ArrowDown", base, true),
        home: stepSVFromKey("Home", base),
        end: stepSVFromKey("End", base),
        pageUp: stepSVFromKey("PageUp", base),
        pageDown: stepSVFromKey("PageDown", base),
        unknown: stepSVFromKey("Escape", base),
      };
    });

    Then("stepSVFromKey returns clamped SV steps and null for unsupported keys", () => {
      expect(keyResults.right).toEqual({ s: 0.51, v: 0.5 });
      expect(keyResults.leftShift).toEqual({ s: 0.4, v: 0.5 });
      expect(keyResults.up).toEqual({ s: 0.5, v: 0.51 });
      expect(keyResults.downShift).toEqual({ s: 0.5, v: 0.4 });
      expect(keyResults.home).toEqual({ s: 0, v: 0.5 });
      expect(keyResults.end).toEqual({ s: 1, v: 0.5 });
      expect(keyResults.pageUp).toEqual({ s: 0.5, v: 0.6 });
      expect(keyResults.pageDown).toEqual({ s: 0.5, v: 0.4 });
      expect(keyResults.unknown).toBeNull();
    });
  });

  Scenario("Wheel geometry and numeric channel keyboard stepping wrap and clamp predictably", ({ When, Then }) => {
    let angles: Record<string, number> = {};
    let thumbs: Record<string, { left: number; top: number }> = {};
    let hueSteps: Record<string, number | null> = {};
    let channelSteps: Record<string, number | null> = {};

    When("mapping wheel pointer angles and computing thumb coordinates", () => {
      const rect = { left: 0, top: 0, width: 200, height: 200 };
      angles = {
        top: pointToWheelHue(100, 10, rect),
        right: pointToWheelHue(190, 100, rect),
        bottom: pointToWheelHue(100, 190, rect),
        left: pointToWheelHue(10, 100, rect),
        center: pointToWheelHue(100, 100, rect),
      };
      thumbs = {
        top: wheelHueThumbPosition(0),
        right: wheelHueThumbPosition(90, 1),
        neg: wheelHueThumbPosition(-90, 1),
      };
    });

    Then("pointToWheelHue places 0 degrees at 12 o'clock and wheelHueThumbPosition places thumbs on the ring", () => {
      expect(angles.top).toBeCloseTo(0, 1);
      expect(angles.right).toBeCloseTo(90, 1);
      expect(angles.bottom).toBeCloseTo(180, 1);
      expect(angles.left).toBeCloseTo(270, 1);
      expect(angles.center).toBe(0);
      expect(thumbs.top.left).toBeCloseTo(50, 1);
      expect(thumbs.top.top).toBeCloseTo(5.5, 1);
      expect(thumbs.right.left).toBeCloseTo(100, 1);
      expect(thumbs.right.top).toBeCloseTo(50, 1);
      expect(thumbs.neg.left).toBeCloseTo(0, 1);
      expect(thumbs.neg.top).toBeCloseTo(50, 1);
    });

    When("stepping hue and numeric channels via keyboard with and without Shift", () => {
      hueSteps = {
        right: stepHueFromKey("ArrowRight", 359, false),
        upShift: stepHueFromKey("ArrowUp", 355, true),
        left: stepHueFromKey("ArrowLeft", 0, false),
        downShift: stepHueFromKey("ArrowDown", 5, true),
        pageUp: stepHueFromKey("PageUp", 340),
        pageDown: stepHueFromKey("PageDown", 10),
        home: stepHueFromKey("Home", 120),
        end: stepHueFromKey("End", 120),
        unknown: stepHueFromKey("Tab", 120),
      };
      channelSteps = {
        up: stepChannelFromKey("ArrowUp", 10, 0, 255),
        upShift: stepChannelFromKey("ArrowUp", 10, 0, 255, true),
        downClamp: stepChannelFromKey("ArrowDown", 5, 0, 255, true),
        customStep: stepChannelFromKey("ArrowUp", 0.1, 0, 0.4, false, 0.01),
        unknown: stepChannelFromKey("Enter", 10, 0, 255),
      };
    });

    Then("stepHueFromKey wraps around 0 and 360 and stepChannelFromKey clamps to channel bounds", () => {
      expect(hueSteps.right).toBe(0);
      expect(hueSteps.upShift).toBe(10);
      expect(hueSteps.left).toBe(359);
      expect(hueSteps.downShift).toBe(350);
      expect(hueSteps.pageUp).toBe(10);
      expect(hueSteps.pageDown).toBe(340);
      expect(hueSteps.home).toBe(0);
      expect(hueSteps.end).toBe(359);
      expect(hueSteps.unknown).toBeNull();
      expect(channelSteps.up).toBe(11);
      expect(channelSteps.upShift).toBe(20);
      expect(channelSteps.downClamp).toBe(0);
      expect(channelSteps.customStep).toBeCloseTo(0.11, 4);
      expect(channelSteps.unknown).toBeNull();
    });
  });
});
