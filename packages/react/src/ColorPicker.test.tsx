import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ChromeColorPicker,
  CircleColorPicker,
  ColorInput,
  ColorPicker,
  ColorPickerPopover,
  ColorSwatch,
  CompactColorPicker,
  ContrastBadge,
  SliderColorPicker,
  SwatchesColorPicker,
  WheelColorPicker,
} from "./index";

afterEach(cleanup);

describe("ColorPicker (React)", () => {
  it("renders untrusted recent colors as transparent", () => {
    const { container } = render(<ColorPicker recentColors={["url(https://evil.test/x.png)"]} />);
    const swatch = container.querySelector<HTMLButtonElement>(".cp-recent-btn");
    expect(swatch?.style.backgroundColor).toBe("transparent");
    expect(swatch?.getAttribute("style")).not.toContain("url(");
  });

  it("sanitizes malicious ColorSwatch inline background values", () => {
    const { container } = render(<ColorSwatch color="url(https://evil.test/track.png)" />);
    const fill = container.querySelector<HTMLElement>(".cp-swatch-fill");
    expect(fill?.style.backgroundColor).toBe("transparent");
    expect(fill?.getAttribute("style")?.toLowerCase()).not.toContain("url(");
  });

  it("renders with accessible labels and passes axe checks", async () => {
    const { container } = render(
      <ColorPicker defaultValue="#336699" enableAlpha recentColors={["#336699", "#FF5733"]} />,
    );
    expect(screen.getByRole("slider", { name: "Saturation and brightness" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Hue" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Opacity" })).toBeTruthy();
    expect(screen.getByLabelText("Hex color value")).toHaveProperty("value", "#336699");
    expect(screen.getByLabelText("Red")).toHaveProperty("value", "51");
    expect(screen.getByLabelText("Green")).toHaveProperty("value", "102");
    expect(screen.getByLabelText("Blue")).toHaveProperty("value", "153");
    expect(screen.getByLabelText("Alpha percentage")).toHaveProperty("value", "100");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("allows typing a 6-digit hex without clobbering intermediate 3-digit #abc", () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#000000" onChange={onChange} />);
    const input = screen.getByLabelText("Hex color value") as HTMLInputElement;

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "#abc" } });
    expect(input.value).toBe("#abc");
    expect(onChange.mock.lastCall?.[0]).toBe("#AABBCC");

    fireEvent.change(input, { target: { value: "#abcdef" } });
    expect(input.value).toBe("#abcdef");
    expect(onChange.mock.lastCall?.[0]).toBe("#ABCDEF");

    fireEvent.blur(input);
    expect(input.value).toBe("#ABCDEF");
  });

  it("supports Shift+ArrowUp numeric channel stepping, name hidden input, and Korean locale", () => {
    const onChange = vi.fn();
    const { container } = render(<ColorPicker defaultValue="#336699" name="brand" locale="ko" onChange={onChange} />);
    expect(container.querySelector('input[type="hidden"][name="brand"]')?.getAttribute("value")).toBe("#336699");
    expect(screen.getByRole("slider", { name: "색상" })).toBeTruthy();
    expect(screen.getByLabelText("초록")).toHaveProperty("value", "102");
    expect(screen.getByLabelText("파랑")).toHaveProperty("value", "153");

    const rInput = screen.getByLabelText("빨강") as HTMLInputElement;
    fireEvent.keyDown(rInput, { key: "ArrowUp", shiftKey: true });
    expect(Number(rInput.value)).toBeGreaterThanOrEqual(60);
    expect(onChange).toHaveBeenCalled();
  });

  it("updates color via keyboard navigation, sliders, RGB/A inputs, and recent swatches", () => {
    const onChange = vi.fn();
    const onRecent = vi.fn();
    render(
      <ColorPicker
        defaultValue="#336699"
        enableAlpha
        recentColors={["#7CC800"]}
        onChange={onChange}
        onRecentColorsChange={onRecent}
      />,
    );

    const area = screen.getByRole("slider", { name: "Saturation and brightness" });
    fireEvent.keyDown(area, { key: "Home" });
    expect(onChange).toHaveBeenCalled();
    expect(onRecent).toHaveBeenCalled();

    const alphaInput = screen.getByLabelText("Alpha percentage") as HTMLInputElement;
    fireEvent.change(alphaInput, { target: { value: "50" } });
    expect(alphaInput.value).toBe("50");

    const recentBtn = screen.getByRole("button", { name: "Select #7CC800" });
    fireEvent.click(recentBtn);
    expect((screen.getByLabelText("Hex color value") as HTMLInputElement).value).toBe("#7CC800");
  });

  it("respects disabled and theme props", () => {
    const { container } = render(<ColorPicker defaultValue="#336699" disabled theme="ocean" />);
    const root = container.querySelector('[data-slot="color-picker"]');
    expect(root?.getAttribute("data-theme")).toBe("ocean");
    expect(root?.getAttribute("data-disabled")).toBe("true");
    expect((screen.getByLabelText("Hex color value") as HTMLInputElement).disabled).toBe(true);
  });

  it("localizes channel labels and describeColor for JA, ZH, and custom overrides", () => {
    const { unmount } = render(
      <div>
        <ChromeColorPicker defaultValue="#FF0000" enableAlpha locale="ja" />
        <SwatchesColorPicker defaultValue="#EF4444" locale="zh" />
      </div>,
    );
    const toggle = screen.getByRole("button", { name: "カラー形式を切り替え" });
    fireEvent.click(toggle);
    expect(screen.getByLabelText("赤")).toBeTruthy();
    expect(screen.getByLabelText("不透明度（%）")).toBeTruthy();
    fireEvent.click(toggle);
    expect(screen.getByLabelText("彩度（%）")).toBeTruthy();
    fireEvent.click(toggle);
    expect(screen.getByLabelText("OKLCH明度（%）")).toBeTruthy();
    expect(screen.getByRole("button", { name: /选择 #EF4444/ })).toBeTruthy();
    unmount();

    render(<ColorPicker defaultValue="#336699" locale="zh" labels={{ describeColor: () => "自定义颜色说明" }} />);
    expect(screen.getByRole("slider", { name: "饱和度与明度" }).getAttribute("aria-valuetext")).toContain(
      "自定义颜色说明",
    );
    expect(screen.getByLabelText("红")).toBeTruthy();
  });

  it("supports Arabic locale with automatic RTL direction, explicit dir override, and passes axe", async () => {
    const { container, unmount } = render(<ColorPicker defaultValue="#336699" enableAlpha locale="ar" />);
    const root = container.querySelector('[data-slot="color-picker"]');
    expect(root?.getAttribute("dir")).toBe("rtl");
    expect(screen.getByRole("slider", { name: "درجة اللون" })).toBeTruthy();
    expect(screen.getByLabelText("أحمر")).toBeTruthy();
    expect(screen.getByLabelText("نسبة الشفافية")).toBeTruthy();
    expect((await axe.run(container)).violations).toEqual([]);
    unmount();

    const overridden = render(<ColorPicker defaultValue="#336699" locale="ar" dir="ltr" />);
    expect(overridden.container.querySelector('[data-slot="color-picker"]')?.getAttribute("dir")).toBe("ltr");
  });
});

describe("ColorPicker accessibility (React)", () => {
  it("exposes aria-valuetext on HueSlider and AlphaSlider", () => {
    render(<ColorPicker defaultValue="#336699" enableAlpha />);
    expect(screen.getByRole("slider", { name: "Hue" }).getAttribute("aria-valuetext")).toMatch(/^\d+°$/);
    expect(screen.getByRole("slider", { name: "Opacity" }).getAttribute("aria-valuetext")).toBe("100%");
  });

  it("renders ContrastBadge with role group", () => {
    const { container } = render(<ContrastBadge foreground="#111827" background="#FFFFFF" />);
    const badge = container.querySelector('[data-slot="contrast-badge"]');
    expect(badge?.getAttribute("role")).toBe("group");
    expect(screen.getByRole("group", { name: /^Contrast:/ })).toBeTruthy();
  });

  it("renders a polite live region announcing copied state in ColorInput", async () => {
    const { container } = render(<ColorInput defaultValue="#10B981" copyable />);
    const live = container.querySelector('[aria-live="polite"][aria-atomic="true"]');
    expect(live?.classList.contains("cp-sr-only")).toBe(true);
    expect(live?.textContent).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "Copy color" }));
    await waitFor(() => expect(live?.textContent).toBe("Copied"));
  });

  it("labels recent and swatch containers as groups with localized names", () => {
    render(<ColorPicker defaultValue="#336699" locale="ko" recentColors={["#336699"]} />);
    expect(screen.getByRole("group", { name: "최근 색상" }).className).toBe("cp-recent");
    cleanup();

    render(<SwatchesColorPicker defaultValue="#10B981" locale="ko" />);
    expect(screen.getByRole("group", { name: "색상 팔레트" }).className).toBe("cp-swatches-matrix");
    cleanup();

    render(<CompactColorPicker defaultValue="#3B82F6" locale="ko" />);
    expect(screen.getByRole("group", { name: "색상 팔레트" }).className).toBe("cp-swatch-grid");
    cleanup();

    render(<CircleColorPicker defaultValue="#3B82F6" locale="ko" />);
    expect(screen.getByRole("group", { name: "색상 팔레트" }).className).toBe("cp-swatch-grid");
    cleanup();

    render(<SliderColorPicker defaultValue="#8B5CF6" locale="ko" />);
    expect(screen.getByRole("group", { name: "색상 팔레트" }).className).toBe("cp-slider-strip");
  });
});

describe("ColorPicker variants & popover (React)", () => {
  it("ChromeColorPicker toggles HEX -> RGB -> HSL -> OKLCH formats cleanly", async () => {
    const { container } = render(<ChromeColorPicker defaultValue="#FF0000" enableAlpha />);
    const toggle = screen.getByRole("button", { name: "Cycle color format" });
    expect(screen.getByLabelText("Hex color value")).toHaveProperty("value", "#FF0000");

    fireEvent.click(toggle);
    expect(screen.getByLabelText("Red")).toHaveProperty("value", "255");

    fireEvent.click(toggle);
    expect(screen.getByLabelText("Hue", { selector: "input[type='number']" })).toHaveProperty("value", "0");
    expect(screen.getByLabelText("Saturation percentage")).toHaveProperty("value", "100");
    expect(screen.getByLabelText("Lightness percentage")).toHaveProperty("value", "50");

    fireEvent.click(toggle);
    expect(screen.getByLabelText("OKLCH lightness percentage")).toBeTruthy();
    expect(screen.getByLabelText("OKLCH chroma")).toBeTruthy();
    expect(screen.getByLabelText("OKLCH hue")).toBeTruthy();

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("WheelColorPicker, ContrastBadge, and ColorInput render and pass axe checks", async () => {
    const onChangeEnd = vi.fn();
    const { container } = render(
      <div>
        <WheelColorPicker defaultValue="#3B82F6" contrastAgainst="#FFFFFF" onChangeEnd={onChangeEnd} />
        <ContrastBadge foreground="#111827" background="#FFFFFF" />
        <ColorInput defaultValue="#10B981" name="accent" clearable copyable />
      </div>,
    );
    expect(container.querySelector('[data-slot="wheel-color-picker"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="contrast-badge"]')).toBeTruthy();
    expect(container.querySelector('input[type="hidden"][name="accent"]')).toBeTruthy();

    const wheel = screen.getByRole("slider", { name: "Hue wheel" });
    fireEvent.keyDown(wheel, { key: "ArrowRight", shiftKey: true });
    expect(onChangeEnd).toHaveBeenCalled();

    const clearBtn = screen.getByRole("button", { name: "Clear color" });
    fireEvent.click(clearBtn);
    expect((screen.getByLabelText("HEX color value") as HTMLInputElement).value).toBe("");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("Compact, Circle, Swatches and Slider pickers render and pass axe checks", async () => {
    const { container } = render(
      <div>
        <CompactColorPicker defaultValue="#EF4444" />
        <CircleColorPicker defaultValue="#3B82F6" />
        <SwatchesColorPicker defaultValue="#10B981" />
        <SliderColorPicker defaultValue="#8B5CF6" />
      </div>,
    );
    expect(container.querySelector('[data-slot="compact-color-picker"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="circle-color-picker"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="swatches-color-picker"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="slider-color-picker"]')).toBeTruthy();

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("ColorPickerPopover closes on outside focus and leaves focus there", () => {
    render(
      <>
        <ColorPickerPopover variant="circle" />
        <button type="button">Outside</button>
      </>,
    );
    const trigger = screen.getByRole("button", { name: /Open color picker/i });
    const outside = screen.getByRole("button", { name: "Outside" });
    fireEvent.click(trigger);

    act(() => trigger.focus());
    expect(screen.getByRole("dialog")).toBeTruthy();
    act(() => screen.getByRole("button", { name: "Select #EF4444" }).focus());
    const dialog = screen.getByRole("dialog");
    fireEvent.focusOut(dialog, { relatedTarget: outside });
    act(() => outside.focus());
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(outside);
  });

  it("ColorPickerPopover opens, selects color, closes on Escape restoring focus, and passes axe", async () => {
    const onChange = vi.fn();
    const { container } = render(<ColorPickerPopover defaultValue="#3B82F6" variant="circle" onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: /Open color picker/i });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("tabindex")).toBe("-1");
    expect(dialog.contains(document.activeElement)).toBe(true);

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);

    fireEvent.click(screen.getByRole("button", { name: "Select #EF4444" }));
    expect(onChange.mock.calls[0]?.[0]).toBe("#EF4444");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
