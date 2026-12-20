import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ColorPicker } from "./ColorPicker";

afterEach(cleanup);

describe("ColorPicker (React)", () => {
  it("renders with accessible labels and passes axe checks", async () => {
    const { container } = render(
      <ColorPicker defaultValue="#336699" enableAlpha recentColors={["#336699", "#FF5733"]} />,
    );
    expect(screen.getByRole("slider", { name: "Saturation and brightness" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Hue" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Alpha" })).toBeTruthy();
    expect(screen.getByLabelText("Hex")).toHaveProperty("value", "#336699");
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
    const input = screen.getByLabelText("Hex") as HTMLInputElement;

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "#abc" } });
    expect(input.value).toBe("#abc");
    expect(onChange).toHaveBeenLastCalledWith("#AABBCC");

    fireEvent.change(input, { target: { value: "#abcdef" } });
    expect(input.value).toBe("#abcdef");
    expect(onChange).toHaveBeenLastCalledWith("#ABCDEF");

    fireEvent.blur(input);
    expect(input.value).toBe("#ABCDEF");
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

    const recentBtn = screen.getByRole("button", { name: "Use recent color #7CC800" });
    fireEvent.click(recentBtn);
    expect((screen.getByLabelText("Hex") as HTMLInputElement).value).toBe("#7CC800");
  });

  it("respects disabled and theme props", () => {
    const { container } = render(<ColorPicker defaultValue="#336699" disabled theme="ocean" />);
    const root = container.querySelector('[data-slot="color-picker"]');
    expect(root?.getAttribute("data-theme")).toBe("ocean");
    expect(root?.getAttribute("data-disabled")).toBe("true");
    expect((screen.getByLabelText("Hex") as HTMLInputElement).disabled).toBe(true);
  });
});
