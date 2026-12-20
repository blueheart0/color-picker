import { describe, expect, it } from "vitest";
import { ColorController, hsvToRgb, parseColor, pointToSV, pushRecentColor, rgbaToHex, rgbToHsv } from "./index";

describe("convert", () => {
  it("parses hex variants", () => {
    expect(parseColor("#f00")).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseColor("00FF00")).toEqual({ r: 0, g: 255, b: 0, a: 1 });
    expect(parseColor("#0000FF80")?.a).toBeCloseTo(0.5, 1);
  });
  it("parses rgb()/rgba()", () => {
    expect(parseColor("rgb(1, 2, 3)")).toEqual({ r: 1, g: 2, b: 3, a: 1 });
    expect(parseColor("rgba(1,2,3,0.5)")?.a).toBe(0.5);
  });
  it("rejects invalid input", () => {
    expect(parseColor("#12")).toBeNull();
    expect(parseColor("nope")).toBeNull();
  });
  it("round-trips rgb <-> hsv", () => {
    for (const hex of ["#7CC800", "#123456", "#FFFFFF", "#000000", "#FF00FF"]) {
      const rgba = parseColor(hex)!;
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

describe("helpers", () => {
  it("maps pointer to s/v with clamping", () => {
    const rect = { left: 0, top: 0, width: 100, height: 100 };
    expect(pointToSV(50, 25, rect)).toEqual({ s: 0.5, v: 0.75 });
    expect(pointToSV(-10, 500, rect)).toEqual({ s: 0, v: 0 });
  });
  it("dedups and caps recent colors", () => {
    expect(pushRecentColor(["#AAA", "#BBB"], "#bbb", 2)).toEqual(["#BBB", "#AAA"]);
    expect(pushRecentColor(["#1", "#2"], "#3", 2)).toEqual(["#3", "#1"]);
  });
});
