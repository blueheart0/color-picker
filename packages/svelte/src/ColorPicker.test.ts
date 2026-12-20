import axe from "axe-core";
import { flushSync, mount, unmount } from "svelte";
import { describe, expect, it } from "vitest";
import ColorPicker from "./lib/ColorPicker.svelte";

describe("ColorPicker (Svelte)", () => {
  it("renders all controls including alpha channel and passes axe checks", async () => {
    const target = document.createElement("div");
    document.body.appendChild(target);
    const app = mount(ColorPicker as never, {
      target,
      props: { value: "#336699", enableAlpha: true, theme: "rose", recentColors: ["#336699", "#FF5733"] },
    });
    flushSync();

    expect(target.querySelector('[data-slot="color-picker"]')?.getAttribute("data-theme")).toBe("rose");
    expect((target.querySelector('[data-slot="hex-input"]') as HTMLInputElement).value).toBe("#336699");
    expect((target.querySelector('[data-slot="channel-a"]') as HTMLInputElement).value).toBe("100");

    const results = await axe.run(target);
    expect(results.violations).toEqual([]);

    unmount(app);
    target.remove();
  });

  it("allows typing a 6-digit hex without clobbering intermediate 3-digit #abc", () => {
    const target = document.createElement("div");
    document.body.appendChild(target);
    const app = mount(ColorPicker as never, {
      target,
      props: { value: "#000000" },
    });
    flushSync();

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

    unmount(app);
    target.remove();
  });
});
