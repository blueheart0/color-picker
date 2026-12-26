import axe from "axe-core";
import { flushSync, mount, tick, unmount } from "svelte";
import { describe, expect, it, vi } from "vitest";
import {
  AlphaSlider,
  ChromeColorPicker,
  CircleColorPicker,
  ColorInput,
  ColorPicker,
  ColorPickerPopover,
  ColorSwatch,
  ColorWheel,
  CompactColorPicker,
  ContrastBadge,
  HueSlider,
  SliderColorPicker,
  SwatchesColorPicker,
  WheelColorPicker,
} from "./lib/index";

function mountTemp(
  Comp: unknown,
  props: Record<string, unknown>,
  events?: Record<string, (event: CustomEvent<string>) => void>,
) {
  const target = document.createElement("div");
  document.body.appendChild(target);
  const app = mount(Comp as never, { target, props, events });
  flushSync();
  return {
    target,
    cleanup: () => {
      unmount(app);
      target.remove();
    },
  };
}

describe("ColorPicker (Svelte)", () => {
  it.each([
    [ColorSwatch, { color: "url(https://example.test/color.png)" }],
    [ColorPickerPopover, { value: "url(https://example.test/color.png)" }],
  ] as const)("uses a safe background color for invalid swatch CSS", (Component, props) => {
    const { target, cleanup } = mountTemp(Component, props);
    const swatch = target.querySelector<HTMLElement>(".cp-swatch-fill");
    expect(swatch?.style.backgroundColor).toBe("transparent");
    expect(swatch?.style.backgroundImage).toBe("");
    cleanup();
  });

  it("renders all controls including alpha channel and passes axe checks", async () => {
    const { target, cleanup } = mountTemp(ColorPicker, {
      value: "#336699",
      enableAlpha: true,
      theme: "rose",
      recentColors: ["#336699", "#FF5733"],
    });
    expect(target.querySelector('[data-slot="color-picker"]')?.getAttribute("data-theme")).toBe("rose");
    expect((target.querySelector('[data-slot="hex-input"]') as HTMLInputElement).value).toBe("#336699");
    expect((target.querySelector('[data-slot="channel-a"]') as HTMLInputElement).value).toBe("100");
    expect((await axe.run(target)).violations).toEqual([]);
    cleanup();
  });

  it("allows typing a 6-digit hex without clobbering intermediate 3-digit #abc", () => {
    const { target, cleanup } = mountTemp(ColorPicker, { value: "#000000" });
    const input = target.querySelector('[data-slot="hex-input"]') as HTMLInputElement;
    input.dispatchEvent(new FocusEvent("focus"));
    input.value = "#abc";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    expect(input.value).toBe("#abc");

    input.value = "#abcdef";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    expect(input.value).toBe("#abcdef");

    input.dispatchEvent(new FocusEvent("blur"));
    flushSync();
    expect(input.value).toBe("#ABCDEF");
    cleanup();
  });

  it("supports Shift+ArrowUp numeric channel stepping, name hidden input, Korean locale, and onChangeEnd", () => {
    const onChangeEnd = vi.fn();
    const { target, cleanup } = mountTemp(ColorPicker, {
      value: "#336699",
      name: "brand",
      locale: "ko",
      onChangeEnd,
    });
    expect(target.querySelector('input[type="hidden"][name="brand"]')?.getAttribute("value")).toBe("#336699");
    expect(target.querySelector('[data-slot="hue-slider"]')?.getAttribute("aria-label")).toBe("색상");
    expect(target.querySelector('[data-slot="channel-r"]')?.getAttribute("aria-label")).toBe("빨강");

    const rInput = target.querySelector('[data-slot="channel-r"]') as HTMLInputElement;
    rInput.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", shiftKey: true, bubbles: true }));
    flushSync();
    expect(Number(rInput.value)).toBeGreaterThanOrEqual(60);
    expect(onChangeEnd).toHaveBeenCalledWith(
      "#3D6699",
      expect.objectContaining({ hex: "#3D6699", rgba: { r: 61, g: 102, b: 153, a: 1 } }),
    );
    cleanup();
  });

  it("localizes channel labels, SwatchesColorPicker, and describeColor for JA/ZH and overrides", () => {
    const chrome = mountTemp(ChromeColorPicker, { value: "#FF0000", enableAlpha: true, locale: "ja" });
    const toggle = chrome.target.querySelector('[data-slot="format-toggle"]') as HTMLButtonElement;
    expect(toggle.getAttribute("aria-label")).toBe("カラー形式を切り替え");
    toggle.click();
    flushSync();
    expect(chrome.target.querySelector('[data-slot="channel-r"]')?.getAttribute("aria-label")).toBe("赤");
    expect(chrome.target.querySelector('[data-slot="channel-a"]')?.getAttribute("aria-label")).toBe("不透明度（%）");
    toggle.click();
    flushSync();
    expect(chrome.target.querySelector('[data-slot="channel-s"]')?.getAttribute("aria-label")).toBe("彩度（%）");
    toggle.click();
    flushSync();
    expect(chrome.target.querySelector('[data-slot="channel-l"]')?.getAttribute("aria-label")).toBe("OKLCH明度（%）");
    chrome.cleanup();

    const swatches = mountTemp(SwatchesColorPicker, { value: "#EF4444", locale: "zh" });
    expect(swatches.target.querySelector('button[aria-label*="选择 #EF4444"]')).toBeTruthy();
    swatches.cleanup();

    const picker = mountTemp(ColorPicker, {
      value: "#336699",
      locale: "zh",
      labels: { describeColor: () => "自定义颜色说明" },
    });
    expect(picker.target.querySelector('[data-slot="area"]')?.getAttribute("aria-valuetext")).toContain(
      "自定义颜色说明",
    );
    expect(picker.target.querySelector('[data-slot="channel-r"]')?.getAttribute("aria-label")).toBe("红");
    picker.cleanup();
  });

  it("supports Arabic locale with automatic RTL direction, explicit dir override, and passes axe", async () => {
    const arPicker = mountTemp(ColorPicker, { value: "#336699", enableAlpha: true, locale: "ar" });
    expect(arPicker.target.querySelector('[data-slot="color-picker"]')?.getAttribute("dir")).toBe("rtl");
    expect(arPicker.target.querySelector('[data-slot="hue-slider"]')?.getAttribute("aria-label")).toBe("درجة اللون");
    expect(arPicker.target.querySelector('[data-slot="channel-r"]')?.getAttribute("aria-label")).toBe("أحمر");
    expect(arPicker.target.querySelector('[data-slot="channel-a"]')?.getAttribute("aria-label")).toBe("نسبة الشفافية");
    expect((await axe.run(arPicker.target)).violations).toEqual([]);
    arPicker.cleanup();

    const overridden = mountTemp(ColorPicker, { value: "#336699", locale: "ar", dir: "ltr" });
    expect(overridden.target.querySelector('[data-slot="color-picker"]')?.getAttribute("dir")).toBe("ltr");
    overridden.cleanup();
  });
});

describe("ColorPicker variants & popover (Svelte)", () => {
  it.each([
    [ColorInput, { open: true }],
    [ColorPickerPopover, { open: true, variant: "chrome" }],
  ] as const)("forwards the picker snapshot through onChangeEnd", (Component, props) => {
    const onChangeEnd = vi.fn();
    const changeEnd = vi.fn();
    const { target, cleanup } = mountTemp(
      Component,
      { ...props, value: "#FF0000", outputFormat: "rgb", onChangeEnd },
      { changeEnd },
    );
    const hue = target.querySelector('[data-slot="hue-slider"]') as HTMLInputElement;
    hue.value = "120";
    hue.dispatchEvent(new Event("input", { bubbles: true }));
    hue.dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowRight", bubbles: true }));
    flushSync();
    expect(onChangeEnd).toHaveBeenCalledWith(
      "rgb(0, 255, 0)",
      expect.objectContaining({ hex: "#00FF00", hsva: { h: 120, s: 1, v: 1, a: 1 } }),
    );
    expect(changeEnd).toHaveBeenCalledWith(expect.objectContaining({ detail: "rgb(0, 255, 0)" }));
    cleanup();
  });

  it("ChromeColorPicker toggles HEX -> RGB -> HSL -> OKLCH and passes axe", async () => {
    const { target, cleanup } = mountTemp(ChromeColorPicker, { value: "#FF0000", enableAlpha: true });
    const toggle = target.querySelector('[data-slot="format-toggle"]') as HTMLButtonElement;
    expect(target.querySelector('[data-slot="hex-input"]')).toBeTruthy();

    toggle.click();
    flushSync();
    expect(target.querySelector('[data-slot="channel-r"]')).toBeTruthy();

    toggle.click();
    flushSync();
    expect(target.querySelector('[data-slot="channel-h"]')).toBeTruthy();

    toggle.click();
    flushSync();
    expect(target.querySelector('[data-slot="format-bar"]')?.getAttribute("data-format")).toBe("oklch");
    expect(target.querySelector('[data-slot="channel-l"]')).toBeTruthy();
    expect(target.querySelector('[data-slot="channel-c"]')).toBeTruthy();
    expect(target.querySelector('[data-slot="channel-h"]')).toBeTruthy();

    expect((await axe.run(target)).violations).toEqual([]);
    cleanup();
  });

  it("WheelColorPicker, ContrastBadge, and ColorInput render and pass axe checks", async () => {
    const onChangeEnd = vi.fn();
    const wheelMount = mountTemp(WheelColorPicker, {
      value: "#3B82F6",
      contrastAgainst: "#FFFFFF",
      onChangeEnd,
    });
    expect(wheelMount.target.querySelector('[data-slot="wheel-color-picker"]')).toBeTruthy();
    expect(wheelMount.target.querySelector('[data-slot="contrast-badge"]')).toBeTruthy();

    const wheel = wheelMount.target.querySelector('[role="slider"][aria-label="Hue wheel"]') as HTMLElement;
    wheel.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", shiftKey: true, bubbles: true }));
    flushSync();
    expect(onChangeEnd).toHaveBeenCalled();
    expect((await axe.run(wheelMount.target)).violations).toEqual([]);
    wheelMount.cleanup();

    const badgeMount = mountTemp(ContrastBadge, { foreground: "#111827", background: "#FFFFFF" });
    expect(badgeMount.target.querySelector(".cp-contrast-pill")?.getAttribute("data-pass")).toBe("true");
    expect(badgeMount.target.querySelector(".cp-contrast-pill")?.textContent?.trim()).toBe("AAA");
    expect((await axe.run(badgeMount.target)).violations).toEqual([]);
    badgeMount.cleanup();

    const inputMount = mountTemp(ColorInput, {
      value: "#10B981",
      name: "accent",
      clearable: true,
      copyable: true,
    });
    expect(inputMount.target.querySelector('input[type="hidden"][name="accent"]')?.getAttribute("value")).toBe(
      "#10B981",
    );
    const trigger = inputMount.target.querySelector('[data-slot="color-input-trigger"]') as HTMLButtonElement;
    trigger.click();
    flushSync();
    expect(inputMount.target.querySelector('[role="dialog"]')).toBeTruthy();
    expect((await axe.run(inputMount.target)).violations).toEqual([]);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    flushSync();
    expect(inputMount.target.querySelector('[role="dialog"]')).toBeNull();

    const clearBtn = inputMount.target.querySelector('[data-slot="color-input-clear"]') as HTMLButtonElement;
    clearBtn.click();
    flushSync();
    expect((inputMount.target.querySelector('[data-slot="color-input-field"]') as HTMLInputElement).value).toBe("");
    inputMount.cleanup();
  });

  it("Compact, Circle, Swatches and Slider pickers render and pass axe", async () => {
    for (const [Comp, slot] of [
      [CompactColorPicker, "compact-color-picker"],
      [CircleColorPicker, "circle-color-picker"],
      [SwatchesColorPicker, "swatches-color-picker"],
      [SliderColorPicker, "slider-color-picker"],
    ] as const) {
      const { target, cleanup } = mountTemp(Comp, { value: "#3B82F6" });
      expect(target.querySelector(`[data-slot="${slot}"]`)).toBeTruthy();
      expect((await axe.run(target)).violations).toEqual([]);
      cleanup();
    }
  });

  it("ColorPickerPopover opens, closes on Escape restoring focus, and passes axe", async () => {
    const { target, cleanup } = mountTemp(ColorPickerPopover, { value: "#3B82F6", variant: "circle" });
    const trigger = target.querySelector('[data-slot="popover-trigger"]') as HTMLButtonElement;
    trigger.click();
    flushSync();
    expect(target.querySelector('[role="dialog"]')).toBeTruthy();
    expect((await axe.run(target)).violations).toEqual([]);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    flushSync();
    expect(target.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    cleanup();
  });

  it.each([
    [ColorPickerPopover, "popover-trigger"],
    [ColorInput, "color-input-trigger"],
  ] as const)("closes the dialog when focus leaves and keeps focus on the destination", async (Component, slot) => {
    const { target, cleanup } = mountTemp(Component, { value: "#3B82F6", variant: "chrome", id: "brand-picker" });
    const outside = document.createElement("button");
    target.after(outside);
    const trigger = target.querySelector(`[data-slot="${slot}"]`) as HTMLButtonElement;
    trigger.focus();
    trigger.click();
    await tick();
    await tick();

    const panel = target.querySelector('[role="dialog"]') as HTMLElement;
    const hue = panel.querySelector('[data-slot="hue-slider"]') as HTMLInputElement;
    expect(panel.id).toBe("brand-picker");
    expect(trigger.getAttribute("aria-controls")).toBe(panel.id);
    hue.focus();
    trigger.focus();
    flushSync();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    hue.focus();
    outside.focus();
    flushSync();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(target.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(outside);
    outside.remove();
    cleanup();
  });
});

describe("ColorPicker accessibility (Svelte)", () => {
  it("exposes aria-valuetext on ColorWheel, HueSlider, and AlphaSlider", () => {
    const wheel = mountTemp(ColorWheel, { hue: 210 });
    expect(wheel.target.querySelector('[data-slot="wheel-ring"]')?.getAttribute("aria-valuetext")).toBe("210°");
    wheel.cleanup();

    const hue = mountTemp(HueSlider, { hue: 210 });
    expect(hue.target.querySelector('[data-slot="hue-slider"]')?.getAttribute("aria-valuetext")).toBe("210°");
    hue.cleanup();

    const alpha = mountTemp(AlphaSlider, {
      alpha: 0.42,
      rgba: { r: 255, g: 0, b: 0, a: 0.42 },
      rgbString: "rgb(255 0 0)",
    });
    expect(alpha.target.querySelector('[data-slot="alpha-slider"]')?.getAttribute("aria-valuetext")).toBe("42%");
    alpha.cleanup();
  });

  it("uses format-specific ColorInput aria-label and polite copy live region", () => {
    const { target, cleanup } = mountTemp(ColorInput, {
      value: "#10B981",
      outputFormat: "oklch",
      copyable: true,
    });
    expect(target.querySelector('[data-slot="color-input-field"]')?.getAttribute("aria-label")).toBe(
      "OKLCH color value",
    );
    const live = target.querySelector(".cp-sr-only");
    expect(live?.getAttribute("aria-live")).toBe("polite");
    expect(live?.getAttribute("aria-atomic")).toBe("true");
    expect(live?.textContent).toBe("");
    cleanup();
  });

  it("renders ContrastBadge as a labeled group without status role", () => {
    const { target, cleanup } = mountTemp(ContrastBadge, { foreground: "#111827", background: "#FFFFFF" });
    const badge = target.querySelector('[data-slot="contrast-badge"]');
    expect(badge?.getAttribute("role")).toBe("group");
    expect(badge?.getAttribute("aria-label")).toMatch(/^Contrast:/);
    expect(target.querySelector('[role="status"]')).toBeNull();
    cleanup();
  });

  it("labels recent colors and swatch containers as groups", () => {
    const picker = mountTemp(ColorPicker, { value: "#336699", recentColors: ["#336699"] });
    expect(picker.target.querySelector(".cp-recent")?.getAttribute("role")).toBe("group");
    expect(picker.target.querySelector(".cp-recent")?.getAttribute("aria-label")).toBe("Recent colors");
    picker.cleanup();

    const swatches = mountTemp(SwatchesColorPicker, { value: "#EF4444" });
    expect(swatches.target.querySelector(".cp-swatches-matrix")?.getAttribute("role")).toBe("group");
    expect(swatches.target.querySelector(".cp-swatches-matrix")?.getAttribute("aria-label")).toBe("Color swatches");
    swatches.cleanup();

    for (const [Comp, selector] of [
      [CompactColorPicker, ".cp-swatch-grid"],
      [CircleColorPicker, ".cp-swatch-grid"],
      [SliderColorPicker, ".cp-slider-strip"],
    ] as const) {
      const { target, cleanup } = mountTemp(Comp, { value: "#3B82F6" });
      expect(target.querySelector(selector)?.getAttribute("role")).toBe("group");
      expect(target.querySelector(selector)?.getAttribute("aria-label")).toBe("Color swatches");
      cleanup();
    }
  });

  it("moves focus into ColorPickerPopover on open and restores it on Escape", async () => {
    const { target, cleanup } = mountTemp(ColorPickerPopover, { value: "#3B82F6", variant: "circle" });
    const trigger = target.querySelector('[data-slot="popover-trigger"]') as HTMLButtonElement;
    trigger.click();
    flushSync();
    await tick();
    await tick();
    const dialog = target.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog.getAttribute("tabindex")).toBe("-1");
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).toBe(dialog.querySelector('[data-slot="swatch-item"]'));

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    flushSync();
    await tick();
    expect(document.activeElement).toBe(trigger);
    cleanup();
  });
});
