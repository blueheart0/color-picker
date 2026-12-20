import axe from "axe-core";
import { flushSync, mount, unmount } from "svelte";
import { describe, expect, it } from "vitest";
import {
  ChromeColorPicker,
  CircleColorPicker,
  ColorPicker,
  ColorPickerPopover,
  CompactColorPicker,
  SliderColorPicker,
  SwatchesColorPicker,
} from "./lib/index";

function mountTemp(Comp: unknown, props: Record<string, unknown>) {
  const target = document.createElement("div");
  document.body.appendChild(target);
  const app = mount(Comp as never, { target, props });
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
});

describe("ColorPicker variants & popover (Svelte)", () => {
  it("ChromeColorPicker toggles HEX -> RGB -> HSL and passes axe", async () => {
    const { target, cleanup } = mountTemp(ChromeColorPicker, { value: "#FF0000", enableAlpha: true });
    const toggle = target.querySelector('[data-slot="format-toggle"]') as HTMLButtonElement;
    expect(target.querySelector('[data-slot="hex-input"]')).toBeTruthy();

    toggle.click();
    flushSync();
    expect(target.querySelector('[data-slot="channel-r"]')).toBeTruthy();

    toggle.click();
    flushSync();
    expect(target.querySelector('[data-slot="channel-h"]')).toBeTruthy();

    expect((await axe.run(target)).violations).toEqual([]);
    cleanup();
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
});
